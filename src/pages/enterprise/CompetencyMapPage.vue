<template>
  <div class="animate-fadeIn">
    <button v-if="fromParam === 'positions' && selectedPositionId" class="back-btn" @click="handleBack">
      <ArrowLeftOutlined /> 返回
    </button>

    <div class="page-header" style="margin-bottom: 20px">
      <div class="page-header-left">
        <div class="page-header-icon purple">
          <NodeIndexOutlined />
        </div>
        <div class="page-header-text">
          <h3>职位能力图谱</h3>
          <div class="page-header-subtitle">
            {{ currentPosition ? `${currentPosition.title} · ${currentPosition.enterprise?.company_name}` : '构建和管理职位能力知识图谱' }}
          </div>
        </div>
      </div>
    </div>

    <!-- Position Selector - always visible -->
    <a-card style="margin-bottom: 16px; border-radius: 12px" :styles="{ body: { padding: '16px 20px' } }">
      <div style="display: flex; align-items: center; gap: 12px">
        <span style="font-size: 14px; font-weight: 600; color: #374151; white-space: nowrap">
          选择职位:
        </span>
        <a-select
          placeholder="请选择要编辑图谱的职位"
          style="flex: 1; max-width: 400px"
          v-model:value="selectedPositionId"
          :options="positions.map(p => ({
            label: `${p.title} · ${p.enterprise?.company_name}`,
            value: p.id,
          }))"
          show-search
          :filter-option="(input: string, option: any) =>
            (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
          "
        />
      </div>
    </a-card>

    <template v-if="!selectedPositionId">
      <a-card style="border-radius: 12px">
        <a-empty description="请先选择一个职位来查看和编辑能力图谱" />
      </a-card>
    </template>
    <template v-else-if="loading">
      <a-card style="border-radius: 12px; text-align: center; padding: 60px">
        <a-spin size="large" />
      </a-card>
    </template>
    <template v-else-if="!mapData">
      <a-card style="border-radius: 12px">
        <a-empty description="该职位暂无能力图谱数据" />
      </a-card>
    </template>
    <template v-else>
      <a-row :gutter="16">
        <!-- Main Graph Area -->
        <a-col flex="auto">
          <!-- Toolbar -->
          <a-card style="margin-bottom: 16px; border-radius: 12px" :styles="{ body: { padding: '12px 20px' } }">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
              <a-button @click="handleAddNode" size="small">
                <template #icon><PlusOutlined /></template>
                添加节点
              </a-button>
              <a-button
                @click="handleAddEdge"
                size="small"
                :type="edgeMode ? 'primary' : 'default'"
              >
                <template #icon><ThunderboltOutlined /></template>
                {{ edgeMode ? '请选择节点...' : '添加关联' }}
              </a-button>
              <a-button
                size="small"
                @click="autoLayout"
              >
                <template #icon><AppstoreOutlined /></template>
                自动布局
              </a-button>

              <div style="flex: 1" />

              <!-- Legend -->
              <div style="display: flex; gap: 12px; align-items: center">
                <a-tag
                  v-for="cat in (Object.keys(categoryConfig) as CompetencyCategory[])"
                  :key="cat"
                  :color="categoryConfig[cat].color"
                  style="border-radius: 6px; margin: 0; font-size: 12px"
                >
                  {{ categoryLabel[cat] }}
                </a-tag>
              </div>
            </div>
          </a-card>

          <!-- Graph -->
          <a-card style="border-radius: 12px" :styles="{ body: { padding: 0 } }">
            <CompetencyGraph
              :data="mapData"
              mode="edit"
              @node-select="handleNodeSelect"
              @graph-change="(d: PositionCompetencyMap) => mapData = d"
              :height="520"
            />
          </a-card>

          <!-- Save Bar -->
          <div style="margin-top: 16px; display: flex; justify-content: flex-end; gap: 12px">
            <a-button
              type="primary"
              :loading="saving"
              @click="handleSave"
              style="height: 40px; padding: 0 28px; font-weight: 600; border-radius: 10px"
            >
              <template #icon><SaveOutlined /></template>
              保存图谱
            </a-button>
          </div>
        </a-col>

        <!-- Right Sidebar: Node Edit -->
        <a-col flex="320px">
          <a-card
            style="border-radius: 12px; position: sticky; top: 72px"
            :styles="{ body: { padding: '16px 20px' } }"
          >
            <template #title>
              <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
                <NodeIndexOutlined style="color: #7C3AED" />
                {{ selectedNode ? '编辑节点' : '节点属性' }}
              </span>
            </template>

            <template v-if="selectedNode">
              <a-form :model="nodeFormModel" layout="vertical" @finish="handleNodeSave">
                <a-form-item name="label" label="名称" :rules="[{ required: true, message: '请输入名称' }]">
                  <a-input placeholder="如: Python" style="border-radius: 8px" />
                </a-form-item>
                <a-form-item name="category" label="类别" :rules="[{ required: true }]">
                  <a-select
                    :options="(Object.keys(categoryLabel) as CompetencyCategory[]).map(k => ({
                      label: categoryLabel[k],
                      value: k,
                    }))"
                    style="border-radius: 8px"
                  />
                </a-form-item>
                <a-form-item name="level" label="要求等级">
                  <a-slider :min="1" :max="5" :marks="{ 1: '了解', 3: '熟练', 5: '精通' }" />
                </a-form-item>
                <a-form-item name="weight" label="重要程度">
                  <a-slider :min="1" :max="10" :marks="{ 1: '低', 5: '中', 10: '高' }" />
                </a-form-item>
                <a-form-item name="description" label="描述">
                  <a-textarea :rows="3" placeholder="选填，描述该能力的具体要求" style="border-radius: 8px" />
                </a-form-item>
                <div style="display: flex; gap: 8px">
                  <a-button type="primary" html-type="submit" block style="border-radius: 8px">
                    更新节点
                  </a-button>
                  <a-popconfirm title="确定删除此节点？相关联的边也会被删除" @confirm="handleNodeDelete">
                    <a-button danger style="border-radius: 8px">
                      <template #icon><DeleteOutlined /></template>
                    </a-button>
                  </a-popconfirm>
                </div>
              </a-form>

              <!-- Connected edges info -->
              <div style="margin-top: 16px">
                <div style="font-size: 12px; color: #64748B; font-weight: 600; margin-bottom: 8px">关联关系</div>
                <div
                  v-for="e in connectedEdges"
                  :key="e.id"
                  style="
                    display: flex; align-items: center; gap: 6px;
                    padding: 6px 10px; border-radius: 8px; background: #F8FAFC;
                    margin-bottom: 4px; font-size: 12px;
                  "
                >
                  <span style="color: #64748B">{{ e.source === selectedNode.id ? '→' : '←' }}</span>
                  <span style="color: #334155; font-weight: 500">{{ e.otherLabel }}</span>
                  <a-tag style="border-radius: 4px; font-size: 11px; margin-left: auto">
                    {{ relationLabel[e.relation] }}
                  </a-tag>
                </div>
                <div v-if="connectedEdges.length === 0" style="color: #CBD5E1; font-size: 12px">
                  暂无关联
                </div>
              </div>
            </template>
            <template v-else>
              <div style="text-align: center; padding: 30px 0; color: #94A3B8; font-size: 13px">
                点击图谱中的节点进行编辑
              </div>
            </template>
          </a-card>
        </a-col>
      </a-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  NodeIndexOutlined, ArrowLeftOutlined, PlusOutlined, SaveOutlined,
  DeleteOutlined, ThunderboltOutlined, AppstoreOutlined,
} from '@ant-design/icons-vue'
import CompetencyGraph from '@/components/graph/CompetencyGraph.vue'
import { categoryConfig, categoryLabel, relationLabel } from '@/components/graph/nodeStyles'
import { positionsApi, competencyMapApi } from '@/api'
import type { Position, PositionCompetencyMap, CompetencyNode, CompetencyEdge, CompetencyCategory } from '@/types'

const router = useRouter()
const route = useRoute()

const fromParam = computed(() => route.query.from as string | null)
const positionIdParam = computed(() => route.query.positionId as string | null)

const loading = ref(false)
const saving = ref(false)
const positions = ref<Position[]>([])
const selectedPositionId = ref<number | null>(
  positionIdParam.value ? Number(positionIdParam.value) : null
)
const mapData = ref<PositionCompetencyMap | null>(null)
const selectedNode = ref<CompetencyNode | null>(null)
const edgeMode = ref(false)
const edgeSourceRef = ref<string | null>(null)

// Reactive form model for a-form
const nodeFormModel = reactive<Record<string, any>>({
  label: '',
  category: '',
  level: 3,
  weight: 5,
  description: '',
})

// Load positions list
onMounted(() => {
  positionsApi.mine({ page: 1, page_size: 50 })
    .then(r => { positions.value = r.data.data.items })
    .catch(() => {})
})

// Load competency map when position changes
watch(selectedPositionId, (id) => {
  if (!id) {
    mapData.value = null
    return
  }
  loading.value = true
  competencyMapApi.get(id)
    .then(r => { mapData.value = r.data.data })
    .catch(() => message.error('加载图谱失败'))
    .finally(() => { loading.value = false })
})

const currentPosition = computed(() =>
  positions.value.find(p => p.id === selectedPositionId.value)
)

// Connected edges for selected node
const connectedEdges = computed(() => {
  if (!selectedNode.value || !mapData.value) return []
  return mapData.value.edges
    .filter(e => e.source === selectedNode.value!.id || e.target === selectedNode.value!.id)
    .map(e => {
      const otherNodeId = e.source === selectedNode.value!.id ? e.target : e.source
      const otherNode = mapData.value!.nodes.find(n => n.id === otherNodeId)
      return { ...e, otherLabel: otherNode?.label || '?' }
    })
})

watch(positionIdParam, (val) => {
  if (val) selectedPositionId.value = Number(val)
})

const handlePositionChange = (id: number) => {
  selectedPositionId.value = id
  selectedNode.value = null
  const query: Record<string, string> = { positionId: String(id) }
  if (fromParam.value) query.from = fromParam.value
  router.replace({ path: '/enterprise/competency-map', query })
}

const handleBack = () => {
  if (fromParam.value === 'positions') {
    router.push('/enterprise/positions')
  }
}

const handleNodeSelect = (node: CompetencyNode | null) => {
  if (edgeMode.value && node) {
    if (!edgeSourceRef.value) {
      edgeSourceRef.value = node.id
      message.info(`已选择起点: ${node.label}，请点击目标节点`)
    } else if (edgeSourceRef.value !== node.id) {
      const newEdge: CompetencyEdge = {
        id: `edge_${Date.now()}`,
        source: edgeSourceRef.value,
        target: node.id,
        relation: 'related',
      }
      if (mapData.value) {
        mapData.value = { ...mapData.value, edges: [...mapData.value.edges, newEdge] }
      }
      edgeSourceRef.value = null
      edgeMode.value = false
      message.success('关联已创建')
    }
    return
  }
  selectedNode.value = node
  if (node) {
    nodeFormModel.label = node.label
    nodeFormModel.category = node.category
    nodeFormModel.level = node.level
    nodeFormModel.weight = node.weight
    nodeFormModel.description = node.description || ''
  }
}

const handleAddNode = () => {
  const newNode: CompetencyNode = {
    id: `node_${Date.now()}`,
    label: '新能力',
    category: 'core_skill',
    level: 3,
    weight: 5,
  }
  if (mapData.value) {
    mapData.value = { ...mapData.value, nodes: [...mapData.value.nodes, newNode] }
  }
  selectedNode.value = newNode
  nodeFormModel.label = newNode.label
  nodeFormModel.category = newNode.category
  nodeFormModel.level = newNode.level
  nodeFormModel.weight = newNode.weight
  nodeFormModel.description = ''
  message.info('已添加新节点，请编辑属性')
}

const handleAddEdge = () => {
  edgeMode.value = true
  edgeSourceRef.value = null
  message.info('请点击起点节点，然后点击目标节点')
}

const handleNodeSave = (values: any) => {
  if (!selectedNode.value || !mapData.value) return
  const updatedNodes = mapData.value.nodes.map(n =>
    n.id === selectedNode.value!.id ? { ...n, ...values } : n
  )
  mapData.value = { ...mapData.value, nodes: updatedNodes }
  selectedNode.value = { ...selectedNode.value, ...values }
  message.success('节点已更新')
}

const handleNodeDelete = () => {
  if (!selectedNode.value || !mapData.value) return
  const updatedNodes = mapData.value.nodes.filter(n => n.id !== selectedNode.value!.id)
  const updatedEdges = mapData.value.edges.filter(
    e => e.source !== selectedNode.value!.id && e.target !== selectedNode.value!.id
  )
  mapData.value = { ...mapData.value, nodes: updatedNodes, edges: updatedEdges }
  selectedNode.value = null
  message.success('节点已删除')
}

const handleSave = async () => {
  if (!mapData.value || !selectedPositionId.value) return
  saving.value = true
  try {
    await competencyMapApi.update(selectedPositionId.value, mapData.value)
    message.success('图谱已保存')
  } catch {
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

const autoLayout = () => {
  if (mapData.value) {
    mapData.value = {
      ...mapData.value,
      nodes: mapData.value.nodes.map(n => ({ ...n, x: undefined, y: undefined })),
    }
  }
}
</script>
