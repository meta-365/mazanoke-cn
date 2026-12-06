async function downloadAllImages() {
  const GB = 1024 * 1024 * 1024;
  const chunkSize = 1 * GB;
  const zipFileName = appendFileNameId("mazanoke-images");

  const nameCount = {};
  const getUniqueName = (name) => {
    if (!nameCount[name]) {
      nameCount[name] = 1;
      return name;
    } else {
      const ext = name.includes('.') ? '.' + name.split('.').pop() : '';
      const base = ext ? name.slice(0, -ext.length) : name;
      let newName;
      do {
        newName = `${base} (${nameCount[name]})${ext}`;
        nameCount[name]++;
      } while (nameCount[newName]);
      nameCount[newName] = 1;
      return newName;
    }
  };

  try {
    if (state.isDownloadingAll) return;
    state.isDownloadingAll = true;
    ui.actions.downloadAll.setAttribute("aria-busy", "true");

    const compressedImages = document.querySelectorAll(
      'a.image-output__item-download-button[href^="blob:"]'
    );
    const fetchedEntries = await Promise.all(
      Array.from(compressedImages).map(async (link, index) => {
        try {
          const response = await fetch(link.href);
          if (!response.ok)
            throw new Error(`Failed to fetch image ${index + 1}`);
          return { link, blob: await response.blob() };
        } catch (error) {
          console.error(`Error downloading image ${index + 1}:`, error);
          return null;
        }
      })
    );

    const validEntries = fetchedEntries.filter((entry) => entry !== null);

    if (validEntries.length === 0) {
      throw new Error("No valid images to download");
    }

    let currentZip = new lib.jsZip();
    let totalSize = 0;
    let zipIndex = 1;

    for (const { link, blob } of validEntries) {
      const parsedSize = parseInt(link.dataset.filesize || '', 10);
      const fileSize = Number.isFinite(parsedSize) && parsedSize >= 0 ? parsedSize : blob.size;

      if (totalSize > 0 && totalSize + fileSize > chunkSize) {
        const zipBlob = await currentZip.generateAsync({ type: "blob" });
        await triggerDownload(
          zipBlob,
          `${zipFileName}-${zipIndex.toString().padStart(3, "0")}.zip`
        );

        currentZip = new lib.jsZip();
        totalSize = 0;
        zipIndex++;
      }

      const originalName = link.download || "compressed-image";
      const fileName = getUniqueName(originalName);
      currentZip.file(fileName, blob);
      totalSize += fileSize;
    }

    if (totalSize > 0) {
      const finalName =
        zipIndex === 1
          ? `${zipFileName}.zip`
          : `${zipFileName}-${zipIndex.toString().padStart(3, "0")}.zip`;
      const zipBlob = await currentZip.generateAsync({ type: "blob" });
      await triggerDownload(zipBlob, finalName);
    }
  } catch (error) {
    console.error("Download all images as zip failed:", error);
  } finally {
    ui.actions.downloadAll.setAttribute("aria-busy", "false");
    state.isDownloadingAll = false;
  }
}

async function triggerDownload(blob, filename) {
  return new Promise((resolve) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      resolve();
    }, 100);
  });
}

function revokeOutputRecord(elementId) {
  if (!state.outputItems || !state.outputItems.has(elementId)) return;
  const rec = state.outputItems.get(elementId);
  if (rec.originalUrl) URL.revokeObjectURL(rec.originalUrl);
  if (rec.compressedUrl) URL.revokeObjectURL(rec.compressedUrl);
  if (rec.thumbnailUrl) URL.revokeObjectURL(rec.thumbnailUrl);
  state.outputItems.delete(elementId);
}

function animateAndFinalizeRemoval(targetEl, callback) {
  let completed = false;
  let timerId = null;
  const finish = () => {
    if (completed) return;
    completed = true;
    if (timerId !== null) clearTimeout(timerId);
    targetEl.removeEventListener("animationend", finish);
    callback();
  };
  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || document.hidden) {
    finish();
    return;
  }
  targetEl.addEventListener("animationend", finish, { once: true });
  timerId = setTimeout(finish, 400);
}

async function deleteImage(elementId) {
  if (!elementId) { return }
  const image = document.getElementById(elementId);
  if (!image) { return }
  image.style.pointerEvents = "none";
  image.classList.add("fade-out-shrink");
  await updateImageCounter(-1);
  animateAndFinalizeRemoval(image, () => {
    revokeOutputRecord(elementId);
    image.remove();
    updateOutputEmptyState();
  });
}

async function deleteAllImages() {
  ui.output.content.style.overflow = "hidden";
  ui.output.content.classList.add("fade-out-shrink");
  await updateImageCounter(0, true);
  animateAndFinalizeRemoval(ui.output.content, () => {
    if (state.outputItems) {
      for (const id of Array.from(state.outputItems.keys())) {
        revokeOutputRecord(id);
      }
    }
    ui.output.content.innerHTML = "";
    updateOutputEmptyState();
    ui.output.content.style.overflow = "";
    ui.output.content.classList.remove("fade-out-shrink");
  });
}
