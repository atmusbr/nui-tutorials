<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import Location from "@icons/Location.vue";
import { theme } from "@stores/theme";

defineProps({
  locations: {},
});
const emit = defineEmits(["select"]);

const panX = ref(0);
const panY = ref(0);
const dragging = ref(false);
const dragStart = ref({ x: 0, y: 0 });
const panStart = ref({ x: 0, y: 0 });
const containerRef = ref(null);
const imageRef = ref(null);
const imageSize = ref({ width: 0, height: 0 });
const containerSize = ref({ width: 0, height: 0 });
const zoom = ref(1);
const focusing = ref(false);
const mapUrl = new URL("/images/map.png", import.meta.url).href;

function onImageLoad() {
  if (imageRef.value) {
    imageSize.value = {
      width: imageRef.value.naturalWidth,
      height: imageRef.value.naturalHeight,
    };
  }
}

function getPanLimits() {
  if (!containerRef.value || !imageSize.value.width || !imageSize.value.height) {
    return { maxPanX: 0, maxPanY: 0 };
  }
  const bounds = containerRef.value.getBoundingClientRect();
  const imageAspect = imageSize.value.width / imageSize.value.height;
  let renderedWidth;
  let renderedHeight;
  if (imageAspect > bounds.width / bounds.height) {
    renderedWidth = bounds.width;
    renderedHeight = bounds.width / imageAspect;
  } else {
    renderedHeight = bounds.height;
    renderedWidth = bounds.height * imageAspect;
  }
  const scaledWidth = renderedWidth * zoom.value;
  const scaledHeight = renderedHeight * zoom.value;
  return {
    maxPanX: Math.max(0, (scaledWidth - bounds.width) / 2),
    maxPanY: Math.max(0, (scaledHeight - bounds.height) / 2),
  };
}

function worldToImage(coords) {
  let x;
  let y;
  if (coords.x >= 0) x = 1363 + coords.x * (949 / 2800);
  else x = 1363 - Math.abs(coords.x) * 0.346;
  if (coords.y >= 0) y = 2811 + coords.y * (-2377 / 7000);
  else y = 2811 + Math.abs(coords.y) * (934 / 2750);
  return { x, y };
}

function markerStyle(coords) {
  const point = worldToImage(coords);
  const normalizedX = point.x / 3000;
  const normalizedY = point.y / 4221;
  if (!containerSize.value.width || !containerSize.value.height) {
    return { left: `${normalizedX * 100}%`, top: `${normalizedY * 100}%` };
  }
  const mapAspect = 3000 / 4221;
  const containerAspect =
    containerSize.value.width / containerSize.value.height;
  let scaleX = 1;
  let scaleY = 1;
  let offsetX = 0;
  let offsetY = 0;
  if (mapAspect > containerAspect) {
    scaleY = containerAspect / mapAspect;
    offsetY = (1 - scaleY) / 2;
  } else {
    scaleX = mapAspect / containerAspect;
    offsetX = (1 - scaleX) / 2;
  }
  return {
    left: `${(offsetX + normalizedX * scaleX) * 100}%`,
    top: `${(offsetY + normalizedY * scaleY) * 100}%`,
  };
}

function onWheel(event) {
  if (!containerRef.value) return;
  const direction = -Math.sign(event.deltaY);
  const nextZoom = Math.max(1, Math.min(4, zoom.value + direction * 0.1));
  if (nextZoom === zoom.value) return;
  const bounds = containerRef.value.getBoundingClientRect();
  const mouseX = event.clientX - bounds.left;
  const mouseY = event.clientY - bounds.top;
  const contentX = (mouseX - bounds.width / 2 - panX.value) / zoom.value;
  const contentY = (mouseY - bounds.height / 2 - panY.value) / zoom.value;
  zoom.value = nextZoom;
  const nextPanX = mouseX - bounds.width / 2 - contentX * zoom.value;
  const nextPanY = mouseY - bounds.height / 2 - contentY * zoom.value;
  const { maxPanX, maxPanY } = getPanLimits();
  panX.value = Math.max(-maxPanX, Math.min(maxPanX, nextPanX));
  panY.value = Math.max(-maxPanY, Math.min(maxPanY, nextPanY));
}

function onMouseDown(event) {
  if (event.target.closest(".marker-clickable")) return;
  dragging.value = true;
  dragStart.value = { x: event.clientX, y: event.clientY };
  panStart.value = { x: panX.value, y: panY.value };
}

function onMouseMove(event) {
  if (!dragging.value || !containerRef.value) return;
  const nextPanX = panStart.value.x + event.clientX - dragStart.value.x;
  const nextPanY = panStart.value.y + event.clientY - dragStart.value.y;
  const { maxPanX, maxPanY } = getPanLimits();
  panX.value = Math.max(-maxPanX, Math.min(maxPanX, nextPanX));
  panY.value = Math.max(-maxPanY, Math.min(maxPanY, nextPanY));
}

function stopDragging() {
  dragging.value = false;
}

let resizeObserver = null;
onMounted(() => {
  if (containerRef.value) {
    const bounds = containerRef.value.getBoundingClientRect();
    containerSize.value = { width: bounds.width, height: bounds.height };
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        containerSize.value = {
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        };
      }
    });
    resizeObserver.observe(containerRef.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect?.();
});

function focusOnLocation(coords) {
  if (!containerRef.value || !imageSize.value.width || !imageSize.value.height) {
    return;
  }
  focusing.value = true;
  const point = worldToImage(coords);
  const normalizedX = point.x / 3000;
  const normalizedY = point.y / 4221;
  const bounds = containerRef.value.getBoundingClientRect();
  const mapAspect = 3000 / 4221;
  let renderedWidth;
  let renderedHeight;
  if (mapAspect > bounds.width / bounds.height) {
    renderedWidth = bounds.width;
    renderedHeight = bounds.width / mapAspect;
  } else {
    renderedHeight = bounds.height;
    renderedWidth = bounds.height * mapAspect;
  }
  const offsetX = (bounds.width - renderedWidth) / 2;
  const offsetY = (bounds.height - renderedHeight) / 2;
  const renderedY = normalizedY * renderedHeight;
  const targetX = offsetX + normalizedX * renderedWidth - bounds.width / 2;
  const targetY = offsetY + renderedY - bounds.height / 2;
  panX.value = -3.5 * targetX;
  panY.value = -3.5 * targetY;
  zoom.value = 3.5;
  const { maxPanX, maxPanY } = getPanLimits();
  panX.value = Math.max(-maxPanX, Math.min(maxPanX, panX.value));
  panY.value = Math.max(-maxPanY, Math.min(maxPanY, panY.value));
  setTimeout(() => {
    focusing.value = false;
  }, 500);
}

defineExpose({ focusOnLocation });
</script>

<template>
  <div
    ref="containerRef"
    class="relative size-full overflow-hidden"
    :class="dragging ? 'cursor-grabbing' : 'cursor-grab'"
    @wheel.prevent="onWheel"
    @mousedown="onMouseDown"
    @mousemove="onMouseMove"
    @mouseup="stopDragging"
    @mouseleave="stopDragging"
  >
    <div
      class="relative origin-center ease-out"
      :class="{
        'transition-transform duration-200': !dragging,
        'transition-transform duration-500 ease-out': focusing,
      }"
      :style="{
        transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
        width: '100%',
        height: '100%',
      }"
    >
      <img
        ref="imageRef"
        :src="mapUrl"
        alt="Mapa"
        class="size-full object-contain pointer-events-none select-none opacity-30"
        draggable="false"
        @load="onImageLoad"
      />

      <div
        v-for="(location, index) in locations"
        :key="`marker-${index}`"
        class="marker-clickable absolute z-10 -translate-y-1/2 -translate-x-1/2 cursor-pointer group"
        :style="markerStyle(location.Coords)"
        @click.stop="emit('select', index, 'list')"
      >
        <div
          class="relative flex items-center justify-center size-4 rounded transition-colors bg-white/60 text-from"
          :class="
            theme.grayscale
              ? 'group-hover:bg-white group-hover:text-from'
              : 'group-hover:bg-main group-hover:text-mainText'
          "
        >
          <Location
            class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-2.5 transition"
          />
        </div>
        <p
          class="absolute top-1/2 left-full ml-1 -translate-y-1/2 whitespace-nowrap text-2xs font-semibold drop-shadow-light transition text-white/75 group-hover:text-white"
        >
          {{ location.Name }}
        </p>
      </div>
    </div>
  </div>
</template>
