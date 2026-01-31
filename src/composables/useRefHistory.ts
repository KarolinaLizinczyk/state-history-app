// @ts-nocheck

import { ref, watch, watchEffect, nextTick } from "vue";

export const useRefHistory = (source, capacity) => {

  const history = ref([])
  const referenceValues = ref([])


  let doingUndo = false;
  let doingRedo = false;


  watch(source, (newSource, oldSource) => {
    if (doingUndo || doingRedo) return;

    referenceValues.value = [];

    if (capacity.value === 0) return;

    if (history.value.length === capacity.value) {
      history.value.pop()
    }

    history.value.unshift(
      clone({
        value: oldSource,
        timestamp: Date.now()
      })
    )

  })

  watchEffect(() => {
    if (history.value.length > capacity.value) {
      history.value.length = history.value.slice(0, capacity.value)
    }
  })

  function undo() {
    doingUndo = true;
    const record = history.value.shift()
    if (record) {        
      referenceValues.value.unshift(
        clone({
          value: source.value,
          timestamp: Date.now()
        })
      )
      
      source.value = clone(record.value);
    }
    nextTick(() => (doingUndo = false));
  }

  function redo() {
    doingRedo = true;
    const record = referenceValues.value.shift()
    if (record) {
      history.value.unshift(
        clone({
          value: source.value,
          timestamp: Date.now()
        })
      )
      source.value = clone(record.value);
    }
    nextTick(() => (doingRedo = false));
  }

  return {
    undo,
    redo,
    history
  };
};

function clone(value: any) {
  return JSON.parse(JSON.stringify(value));
}
