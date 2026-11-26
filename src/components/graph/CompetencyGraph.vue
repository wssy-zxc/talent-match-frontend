<template>
  <div
    ref="containerRef"
    :style="{
      width: '100%',
      height: props.height + 'px',
      borderRadius: 12,
      border: '1px solid #E2E8F0',
      background: '#FAFBFE',
      overflow: 'hidden',
    }"
  />
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import G6 from '@antv/g6'
import { categoryConfig, relationConfig } from './nodeStyles'
import type { CompetencyNode, PositionCompetencyMap, CandidateSkillNode, CompetencyCategory, CompetencyRelation } from '@/types'

const props = withDefaults(defineProps<{
  data: PositionCompetencyMap
  mode: 'view' | 'edit' | 'compare'
  candidateOverlays?: CandidateSkillNode[]
  height?: number
}>(), {
  height: 560,
})

const emit = defineEmits<{
  nodeSelect: [node: CompetencyNode | null]
  graphChange: [data: PositionCompetencyMap]
}>()

const containerRef = ref<HTMLDivElement>()
const graphRef = ref<any>(null)
const selectedNodeIdRef = ref<string | null>(null)

const overlayMap = computed(() => {
  if (!props.candidateOverlays) return new Map()
  return new Map(props.candidateOverlays.map(o => [o.node_id, o]))
})

let registered = false

function registerShapes() {
  if (registered) return
  registered = true

  G6.registerNode('competency-node', {
    draw(cfg: any, group: any) {
      const { label, category = 'core_skill', level = 3, weight = 5 } = cfg
      const conf = categoryConfig[category as CompetencyCategory] || categoryConfig.core_skill
      const r = 18 + weight * 2.5
      const isCompare = cfg._compareMode
      const matchStatus = cfg._matchStatus
      const candidateLevel = cfg._candidateLevel

      let fillColor = conf.bgColor
      let strokeColor = conf.borderColor
      let lineWidth = 2

      if (isCompare && matchStatus) {
        if (matchStatus === 'full') {
          fillColor = '#DCFCE7'
          strokeColor = '#16A34A'
          lineWidth = 2.5
        } else if (matchStatus === 'partial') {
          fillColor = '#FEF9C3'
          strokeColor = '#D97706'
          lineWidth = 2.5
        } else {
          fillColor = '#FEE2E2'
          strokeColor = '#EF4444'
          lineWidth = 2.5
        }
      }

      const keyShape = group.addShape('circle', {
        attrs: {
          r,
          fill: fillColor,
          stroke: strokeColor,
          lineWidth,
          cursor: 'pointer',
          shadowColor: conf.color + '20',
          shadowBlur: 8,
          shadowOffsetY: 2,
        },
        name: 'node-circle',
      })

      group.addShape('text', {
        attrs: {
          text: label,
          x: 0,
          y: -2,
          fontSize: 12,
          fontWeight: 600,
          fill: conf.color,
          textAlign: 'center',
          textBaseline: 'middle',
        },
        name: 'node-label',
      })

      const dotR = 3
      const dotGap = 9
      const dotStartX = -((level - 1) * dotGap) / 2
      for (let i = 0; i < 5; i++) {
        group.addShape('circle', {
          attrs: {
            cx: dotStartX + i * dotGap,
            cy: 14,
            r: dotR,
            fill: i < level ? conf.color : '#E2E8F0',
          },
          name: 'node-level-dot',
        })
      }

      if (isCompare && matchStatus) {
        const statusLabel = matchStatus === 'full' ? '匹配' : matchStatus === 'partial' ? '部分' : '缺失'
        group.addShape('text', {
          attrs: {
            text: `${statusLabel} Lv.${candidateLevel}`,
            x: 0,
            y: 26,
            fontSize: 10,
            fill: matchStatus === 'full' ? '#16A34A' : matchStatus === 'partial' ? '#D97706' : '#EF4444',
            textAlign: 'center',
            textBaseline: 'middle',
            fontWeight: 500,
          },
          name: 'node-match-label',
        })
      }

      return keyShape
    },
    update(cfg: any, item: any) {
      const group = item.getContainer()
      const circle = group.find((e: any) => e.get('name') === 'node-circle')
      const conf = categoryConfig[cfg.category as CompetencyCategory] || categoryConfig.core_skill
      const r = 18 + cfg.weight * 2.5
      const isCompare = cfg._compareMode
      const matchStatus = cfg._matchStatus

      let fillColor = conf.bgColor
      let strokeColor = conf.borderColor
      let lineWidth = 2

      if (isCompare && matchStatus) {
        if (matchStatus === 'full') { fillColor = '#DCFCE7'; strokeColor = '#16A34A'; lineWidth = 2.5 }
        else if (matchStatus === 'partial') { fillColor = '#FEF9C3'; strokeColor = '#D97706'; lineWidth = 2.5 }
        else { fillColor = '#FEE2E2'; strokeColor = '#EF4444'; lineWidth = 2.5 }
      }

      if (circle) {
        circle.attr({ r, fill: fillColor, stroke: strokeColor, lineWidth })
      }
    },
  } as any, 'single-node')

  G6.registerEdge('competency-edge', {
    draw(cfg: any, group: any) {
      const { relation = 'related', startPoint, endPoint } = cfg
      const conf = relationConfig[relation as CompetencyRelation] || relationConfig.related

      const keyShape = group.addShape('path', {
        attrs: {
          path: [
            ['M', startPoint.x, startPoint.y],
            ['L', endPoint.x, endPoint.y],
          ],
          stroke: conf.stroke,
          lineWidth: 1.8,
          lineDash: conf.lineDash,
          endArrow: {
            path: 'M 0,0 L 6,3 L 6,-3 Z',
            fill: conf.stroke,
          },
          opacity: 0.7,
        },
        name: 'edge-line',
      })

      const midX = (startPoint.x + endPoint.x) / 2
      const midY = (startPoint.y + endPoint.y) / 2
      group.addShape('text', {
        attrs: {
          text: cfg.label || '',
          x: midX,
          y: midY - 8,
          fontSize: 10,
          fill: '#94A3B8',
          textAlign: 'center',
          textBaseline: 'middle',
          backgroundColor: '#fff',
        },
        name: 'edge-label',
      })

      return keyShape
    },
  } as any, 'single-edge')
}

function initGraph() {
  registerShapes()
  if (!containerRef.value) return

  const containerWidth = containerRef.value.scrollWidth || 800
  const height = props.height
  const data = props.data
  const mode = props.mode
  const isEdit = mode === 'edit'

  const modes: Record<string, string[]> = {
    default: ['drag-canvas', 'zoom-canvas', 'drag-node'],
  }
  if (isEdit) {
    modes.default.push('click-select')
  }

  const g6Nodes = data.nodes.map(n => {
    const overlay = overlayMap.value.get(n.id)
    return {
      id: n.id,
      label: n.label,
      category: n.category,
      level: n.level,
      weight: n.weight,
      _compareMode: mode === 'compare',
      _matchStatus: overlay?.match_status,
      _candidateLevel: overlay?.candidate_level,
      x: n.x,
      y: n.y,
    }
  })

  const g6Edges = data.edges.map(e => ({
    source: e.source,
    target: e.target,
    relation: e.relation,
    label: e.label,
  }))

  const hasPositions = data.nodes.every(n => typeof n.x === 'number' && typeof n.y === 'number')

  const layoutConfig = hasPositions
    ? undefined
    : {
        type: 'force2',
        preventOverlap: true,
        nodeSpacing: 50,
        linkDistance: 180,
        clustering: true,
        nodeClusterBy: 'category',
        clusterNodeStrength: 0.5,
      }

  const graph = new G6.Graph({
    container: containerRef.value,
    width: containerWidth,
    height,
    modes,
    fitView: true,
    fitViewPadding: 40,
    animate: true,
    layout: layoutConfig,
    defaultNode: {
      type: 'competency-node',
    },
    defaultEdge: {
      type: 'competency-edge',
    },
  } as any)

  graph.data({ nodes: g6Nodes, edges: g6Edges })
  graph.render()

  graph.on('node:click', (evt: any) => {
    const { item } = evt
    if (!item) return
    const model = item.getModel() as any
    selectedNodeIdRef.value = model.id as string

    graph.getNodes().forEach((n: any) => {
      graph.updateItem(n, { _selected: false })
    })
    graph.updateItem(item, { _selected: true })

    const nodeData = data.nodes.find(n => n.id === model.id)
    emit('nodeSelect', nodeData || null)
  })

  graph.on('canvas:click', () => {
    selectedNodeIdRef.value = null
    emit('nodeSelect', null)
  })

  if (isEdit) {
    graph.on('node:dragend', (evt: any) => {
      const { item } = evt
      if (!item) return
      const model = item.getModel() as any
      const pos = { x: model.x, y: model.y }

      const updatedNodes = data.nodes.map(n =>
        n.id === model.id ? { ...n, x: pos.x, y: pos.y } : n
      )
      emit('graphChange', { ...data, nodes: updatedNodes })
    })

    graph.on('node:contextmenu', (evt: any) => {
      evt.preventDefault?.()
      const { item } = evt
      if (!item) return
      const model = item.getModel() as any
      const nodeData = data.nodes.find(n => n.id === model.id)
      if (nodeData) emit('nodeSelect', nodeData)
    })
  }

  graphRef.value = graph

  const ro = new ResizeObserver(() => {
    if (containerRef.value && graphRef.value) {
      const w = containerRef.value.scrollWidth
      graphRef.value.changeSize(w, height)
    }
  })
  ro.observe(containerRef.value)

  return () => {
    ro.disconnect()
    graph.destroy()
    graphRef.value = null
  }
}

let cleanup: (() => void) | undefined

onMounted(() => {
  cleanup = initGraph()
})

watch(() => [props.data, props.mode, props.height], () => {
  if (cleanup) cleanup()
  cleanup = initGraph()
}, { deep: true })

onUnmounted(() => {
  if (cleanup) cleanup()
})
</script>
