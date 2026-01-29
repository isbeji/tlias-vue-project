<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryPageApi, queryInfoApi, addApi, deleteApi, updateApi } from '@/api/clazz'
import { queryPageApi as queryAllEmpApi } from '@/api/emp'
import { Plus, EditPen, DeleteFilled } from '@element-plus/icons-vue'

// 学科选项
const subjects = ref([
  { name: 'java', value: 1 },
  { name: '前端', value: 2 },
  { name: '大数据', value: 3 },
  { name: 'Python', value: 4 },
  { name: 'Go', value: 5 },
  { name: '嵌入式', value: 6 }
])

const searchClazz = ref({
  name: '',
  date: [],
  begin: '',
  end: ''
})
const clazzList = ref([])
const masters = ref([])

// 页面加载
onMounted(() => {
  search()
  queryAllEmps()
})

// 监听日期范围变化
watch(() => searchClazz.value.date, (newVal) => {
  if (newVal && newVal.length === 2) {
    searchClazz.value.begin = newVal[0]
    searchClazz.value.end = newVal[1]
  } else {
    searchClazz.value.begin = ''
    searchClazz.value.end = ''
  }
}, { deep: true })

// 查询所有员工（班主任）
const empsqueryparam = ref({
  name: '',
  gender: '',
  date: [],
  begin: '',
  end: ''
})
const queryAllEmps = async () => {
  try {
    const res = await queryAllEmpApi(empsqueryparam.value.name, empsqueryparam.value.gender, empsqueryparam.value.begin, empsqueryparam.value.end, 1, 1000)
    if (res.code) {
      masters.value = res.data.rows;
    }
  } catch (error) {
    console.error('查询员工失败:', error)
  }
}

// 搜索班级
const search = async () => {
  try {
    const res = await queryPageApi(
      searchClazz.value.name,
      searchClazz.value.begin,
      searchClazz.value.end,
      currentPage.value,
      pageSize.value
    )
    if (res.code) {
      clazzList.value = res.data.rows
      total.value = res.data.total
    }
  } catch (error) {
    console.error('搜索失败:', error)
  }
}

// 重置搜索
const clear = () => {
  searchClazz.value = {
    name: '',
    date: [],
    begin: '',
    end: ''
  }
  search()
}

// 分页相关
const currentPage = ref(1)
const pageSize = ref(5)
const background = ref(false)
const total = ref(0)

const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
  search()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  search()
}

// 新增班级
const addClazz = () => {
  dialogTitle.value = '新增班级'
  clazz.value = {
    name: '',
    room: '',
    beginDate: '',
    endDate: '',
    masterId: '',
    subject: ''
  }
  dialogVisible.value = true
  
if (clazzFormRef.value) {
    clazzFormRef.value.resetFields()
  }
}

// 表单引用
const clazzFormRef = ref(null)

// 班级表单数据
const clazz = ref({
  name: '',
  room: '',
  beginDate: '',
  endDate: '',
  masterId: '',
  subject: ''
})

// 对话框控制
const dialogVisible = ref(false)
const dialogTitle = ref('新增班级')

// 保存班级
const save = async () => {
  if (!clazzFormRef.value) return
  
  try {
    const valid = await clazzFormRef.value.validate()
    if (valid) {
      let res
      if (!clazz.value.id) {
        res = await addApi(clazz.value)
      } else {
        res = await updateApi(clazz.value)
      }
      
      if (res.code) {
        ElMessage.success('保存成功')
        dialogVisible.value = false
        search()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    }
  } catch (error) {
    ElMessage.error('表单验证不通过')
    console.error('表单验证失败:', error)
  }
}

// 表单验证规则
const rules = ref({
  name: [
    { required: true, message: '请输入班级名称', trigger: 'blur' },
    { min: 2, max: 20, message: '班级名称长度应在2到20个字符之间', trigger: 'blur' }
  ],
  beginDate: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  endDate: [
    { required: true, message: '请选择结束时间', trigger: 'change' }
  ],
  subject: [
    { required: true, message: '请选择学科', trigger: 'change' }
  ]
})

// 编辑班级
const edit = async (id) => {
  try {
    const res = await queryInfoApi(id)
    if (res.code) {
      clazz.value = res.data
      dialogTitle.value = '编辑班级'
      dialogVisible.value = true
    }
  } catch (error) {
    console.error('查询班级详情失败:', error)
  }
}

// 删除班级
const deleteById = async (id) => {
  ElMessageBox.confirm('此操作将永久删除该部门, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // 删除部门
    const res = await deleteApi(id);
    if (res.code) {
      ElMessage.success('删除成功')
      search()
    }
    else {
      ElMessage.error(res.message)
    }
  }).catch(() => {
    // 用户点击取消，不执行删除操作
    ElMessage.info('已取消删除操作')
  });
}
</script>

<template>
  <h1>班级管理</h1>

  <!-- 搜索表单 -->
  <div class="container">
    <el-form :inline="true" :model="searchClazz" class="demo-form-inline">
      <el-form-item label="班级名称">
        <el-input v-model="searchClazz.name" placeholder="请输入班级名称" clearable />
      </el-form-item>
      <el-form-item label="结课时间">
        <el-date-picker
          v-model="searchClazz.date"
          type="daterange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button type="info" @click="clear">重置</el-button>
      </el-form-item>
    </el-form>
  </div>

  <!-- 操作按钮 -->
  <div class="container">
    <el-button type="primary" @click="addClazz" style="float: right;">
      <el-icon><Plus /></el-icon>新增班级
    </el-button>
  </div>

  <!-- 班级列表 -->
  <div class="container">
    <el-table :data="clazzList" border style="width: 100%">
      <el-table-column type="index" label="序号" width="100" align="center" />
      <el-table-column prop="name" label="班级名称" width="130" align="center" />
      <el-table-column prop="room" label="班级教室" width="130" align="center" />
      <el-table-column prop="masterName" label="班主任" width="130" align="center" />
      <el-table-column prop="beginDate" label="开课时间" width="130" align="center" />
      <el-table-column prop="endDate" label="结课时间" width="130" align="center" />
      <el-table-column prop="status" label="状态" width="100" align="center" />
      <el-table-column prop="updateTime" label="最后操作时间" width="160" align="center" />
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-button type="primary" size="small" @click="edit(scope.row.id)">
            <el-icon><EditPen /></el-icon>编辑
          </el-button>
          <el-button type="danger" size="small" @click="deleteById(scope.row.id)">
            <el-icon><DeleteFilled /></el-icon>删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <!-- 分页 -->
  <div class="container">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[5, 10, 20, 50]"
      :background="background"
      layout="->,total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>

  <!-- 新增/修改班级的对话框 -->
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
    <el-form ref="clazzFormRef" :model="clazz" :rules="rules" label-width="80px">
      <el-form-item label="班级名称" prop="name">
        <el-input v-model="clazz.name" placeholder="请输入班级名称" />
      </el-form-item>

      <el-form-item label="班级教室" prop="room">
        <el-input v-model="clazz.room" placeholder="请输入班级教室" />
      </el-form-item>

      <el-form-item label="开课时间" prop="beginDate">
        <el-date-picker
          v-model="clazz.beginDate"
          type="date"
          placeholder="选择日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 100%;"
        />
      </el-form-item>

      <el-form-item label="结课时间" prop="endDate">
        <el-date-picker
          v-model="clazz.endDate"
          type="date"
          placeholder="选择日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 100%;"
        />
      </el-form-item>

      <el-form-item label="班主任" prop="masterId">
        <el-select v-model="clazz.masterId" placeholder="请选择班主任" style="width: 100%;">
          <el-option
            v-for="master in masters"
            :key="master.id"
            :label="master.name"
            :value="master.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="学科" prop="subject">
        <el-select v-model="clazz.subject" placeholder="请选择学科" style="width: 100%;">
          <el-option
            v-for="subject in subjects"
            :key="subject.value"
            :label="subject.name"
            :value="subject.value"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style scoped>
.container {
  margin: 10px 10px;
}
</style>