<script setup>
import { computed, onMounted, ref } from "vue";
import BrandMark from "@icons/BrandMark.vue";
import Dialog from "@components/Dialog.vue";
import MapViewer from "@components/MapViewer.vue";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import fetchNui from "@utils/fetchNui";
import registerTheme from "@utils/registerTheme";
import { theme } from "@stores/theme";

const isOpen = ref(false);
const locations = ref([]);
const selectedIndex = ref(null);
const listRef = ref(null);
const mapViewerRef = ref(null);
const selectedLocation = computed(() =>
  selectedIndex.value === null
    ? null
    : locations.value[selectedIndex.value] || null,
);

function selectLocation(index, source) {
  selectedIndex.value = index;
  if (source === "map" && mapViewerRef.value && locations.value[index]) {
    mapViewerRef.value.focusOnLocation(locations.value[index].Coords);
  } else if (source === "list" && listRef.value) {
    const item = listRef.value.children[index];
    item?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

useNuiEvent("Open", (payload) => {
  locations.value = payload;
  isOpen.value = true;
});

useNuiEvent("Close", () => {
  isOpen.value = false;
});

useKeyboard("Escape", () => {
  if (isOpen.value) {
    fetchNui("Close");
    isOpen.value = false;
  }
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div
        v-if="isOpen"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <BrandMark
            class="absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5"
            :class="theme.grayscale ? 'text-white' : 'text-main'"
          />
          <div
            class="absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40"
            :class="
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle'
            "
          />
          <BrandMark
            class="absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]"
            :class="
              theme.grayscale ? 'text-white opacity-50' : 'text-main'
            "
          />
          <div
            class="absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20"
            :class="
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle'
            "
          />
          <BrandMark
            class="absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5"
            :class="theme.grayscale ? 'text-white' : 'text-main'"
          />
          <div
            class="absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40"
            :class="
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle'
            "
          />
          <BrandMark
            class="absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]"
            :class="
              theme.grayscale ? 'text-white opacity-50' : 'text-main'
            "
          />
          <div
            class="absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20"
            :class="
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle'
            "
          />
        </div>
      </div>
    </Transition>

    <Transition name="fade-top" />

    <Transition name="fade">
      <div
        v-if="isOpen"
        class="absolute top-0 right-0 size-full flex flex-col"
      >
        <div v-if="isOpen" class="w-full pt-24 pb-6 px-4 text-center">
          <h1 class="text-2xl font-bold text-main mb-2">
            Tutoriais de empregos
          </h1>
          <p class="text-sm text-white/50">
            Selecione um emprego para visualizar o tutorial disponível.
          </p>
        </div>
        <div
          class="flex-1 overflow-hidden [mask-image:linear-gradient(to_top,rgba(0,0,0,0)0%,rgba(0,0,0,1)20%,rgba(0,0,0,1)80%,rgba(0,0,0,0)100%)]"
        >
          <MapViewer
            ref="mapViewerRef"
            :locations="locations"
            @select="selectLocation"
          />
        </div>
      </div>
    </Transition>

    <Dialog
      :show="Boolean(selectedLocation && isOpen)"
      :title="selectedLocation?.Name || ''"
      :video-id="selectedLocation?.Video || ''"
      :index="selectedIndex"
      @close="selectedIndex = null"
      @waypoint="
        typeof selectedIndex === 'number' &&
        fetchNui('Waypoint', { Location: selectedIndex + 1 })
      "
    />
  </div>
</template>
