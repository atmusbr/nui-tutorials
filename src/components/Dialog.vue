<script setup>
import { ref } from "vue";
import { useEventListener } from "@vueuse/core";
import Close from "@icons/Close.vue";
import Location from "@icons/Location.vue";
import VideoPlayer from "./VideoPlayer.vue";
import { theme } from "@stores/theme";

const props = defineProps({
  show: { type: Boolean },
  title: { default: "Título" },
  videoId: { default: "" },
  index: {},
});
const emit = defineEmits(["close", "waypoint"]);
const titleRef = ref(null);
const playerRef = ref(null);
const buttonRef = ref(null);

const close = () => emit("close");
const waypoint = () => emit("waypoint");

useEventListener(document, "pointerdown", (event) => {
  if (!props.show) return;
  const target = event.target;
  if (
    ![titleRef, playerRef, buttonRef].some((item) =>
      item.value?.contains?.(target),
    )
  ) {
    close();
  }
});
</script>

<template>
  <Teleport to="body">
    <Transition name="fade" appear>
      <div
        v-if="show"
        class="fixed top-0 left-0 z-[9994] flex h-full w-full items-center justify-center bg-default bg-opacity-80"
      />
    </Transition>

    <Transition name="zoom" appear>
      <div
        v-if="show"
        class="fixed top-0 left-0 z-[9995] size-full flex flex-col items-center justify-center gap-4 p-8"
      >
        <div class="w-[85rem] flex items-center justify-between">
          <h1 ref="titleRef" class="text-xl font-semibold">{{ title }}</h1>
          <button
            class="text-white/50 hover:text-white transition-colors"
            @click="close"
          >
            <Close class="size-6 min-w-6" />
          </button>
        </div>

        <div
          ref="playerRef"
          class="flex w-[85rem] max-w-full flex-col gap-4 rounded-2xl bg-from/80 shadow-sm"
        >
          <VideoPlayer :video-id="videoId" />
        </div>

        <div class="w-[85rem] flex justify-end">
          <button
            ref="buttonRef"
            class="rounded-md py-1 px-4 text-sm flex items-center gap-2 transition-colors"
            :class="
              theme.grayscale
                ? 'bg-white text-from hover:bg-neutral-300'
                : 'bg-main text-mainText hover:bg-mainHover'
            "
            @click="waypoint"
          >
            <Location class="size-3.5" />
            <span>Marcar emprego no mapa</span>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
