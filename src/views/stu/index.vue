<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryPageApi, queryInfoApi, addApi, deleteApi, updateApi, addViolationApi } from '@/api/student'
import { queryPageApi as queryAllClazzsApi } from '@/api/clazz'

//学历列表数据源
const degrees = ref([{ name: '初中', value: 1 }, { name: '高中', value: 2 }, { name: '大专', value: 3 }, { name: '本科', value: 4 }, { name: '硕士', value: 5 }, { name: '博士', value: 6 }])
//性别列表数据
const genders = ref([{ name: '男', value: 1 }, { name: '女', value: 2 }])
//是否在读
const iscollege = ref([{ name: '是', value: 1 }, { name: '否', value: 0 }])

const searchEmp = ref({
  name: '',
  gender: '',
  degree: '',
  clazzId: ''
})
const studentList = ref([])
const clazzList = ref([])

onMounted(() => {
  queryAllClazzs()
  search()
})

const queryAllClazzs = async () => {
  const res = await queryAllClazzsApi('', '', '', 1, 1000)
  if (res.code) {
    clazzList.value = res.data.rows;
  }
}


const search = async () => {
  const res = await queryPageApi(searchEmp.value.name, searchEmp.value.gender, searchEmp.value.degree, searchEmp.value.clazzId, currentPage.value, pageSize.value);
  if (res.code) {
    studentList.value = res.data.rows;
    total.value = res.data.total;
  }
}

const clear = () => {
  searchEmp.value = {
    name: '',
    gender: '',
    degree: '',
    clazzId: ''
  }
  search()
}

const currentPage = ref(1)
const pageSize = ref(5)
const background = ref(false)
const total = ref(0)
const handleSizeChange = (val) => {
  search();
}
const handleCurrentChange = (val) => {
  search();
}

//新增学生
const student = ref({
  name: '',
  no: '',
  gender: '',
  phone: '',
  idCard: '',
  isCollege: '',
  address: '',
  degree: '',
  graduationDate: '',
  clazzId: ''
})

// 控制弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增学生')

const studentFormRef = ref(null)
const addStudent = () => {
  dialogVisible.value = true
  dialogTitle.value = '新增学生'
  student.value = {
    name: '',
    no: '',
    gender: '',
    phone: '',
    idCard: '',
    isCollege: '',
    address: '',
    degree: '',
    graduationDate: '',
    clazzId: ''
  }
  if (studentFormRef.value) {
    studentFormRef.value.resetFields()
  }
}

//保存学生
const save = async () => {
  if (!studentFormRef.value) {
    return
  }
  studentFormRef.value.validate(async valid => {
    if (valid) { // 校验通过
      let res
      if (!student.value.id) {
        res = await addApi(student.value)
      }
      else {
        res = await updateApi(student.value)
      }
      if (res.code) {
        ElMessage.success('保存成功')
        dialogVisible.value = false
        search()
      }
      else {
        ElMessage.error(res.message)
      }
    }
    else { // 校验不通过
      ElMessage.error('表单验证不通过')
    }
  })
}

//表单校验规则
const rules = ref({
  no: [
    { required: true, message: '请输入学号', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 10, message: '姓名长度应在2到10个字符之间', trigger: 'blur' }
  ],
  gender: [
    { required: true, message: '请选择性别', trigger: 'change' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' }
  ],
  idCard: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    { min: 15, max: 18, message: '身份证号长度应在15到18个字符之间', trigger: 'blur' },
    { pattern: /^\d{17}[\dXx]|\d{15}$/, message: '请输入有效的身份证号', trigger: 'blur' }
  ],
  isCollege: [
    { required: true, message: '请选择是否来自院校', trigger: 'change' }
  ],
  clazzId: [
    { required: true, message: '请选择班级', trigger: 'change' }
  ],
  violationScore: [
    { required: true, message: '请输入违纪扣分', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('请输入违纪扣分'))
        } else if (!/^-?\d+$/.test(value)) {
          callback(new Error('请输入有效的数字'))
        } else if (parseInt(value) <= 0) {
          callback(new Error('违纪扣分必须大于0'))
        } else {
          callback()
        }
      }, 
      trigger: 'blur' 
    }
  ]
});

const edit = async (id) => {
  const res = await queryInfoApi(id)
  if (res.code) {
    student.value = res.data
    dialogVisible.value = true
    dialogTitle.value = '编辑学生'
  }
}

//违纪
const violation = ref({
  violationScore: ''
})

// 控制弹窗
const dialogVisible1 = ref(false)
const dialogTitle1 = ref('新增违纪')

const violationFormRef = ref(null)
const currentStudentId = ref(null)
const addviolation = (id) => {
  currentStudentId.value = id
  dialogVisible1.value = true
  dialogTitle1.value = '新增违纪'
  violation.value = {
    violationScore: ''
  }
  if (violationFormRef.value) {
    violationFormRef.value.resetFields()
  }
}

const saveviolation = async () => {
    if (!currentStudentId.value) {
    ElMessage.error('未指定学生ID')
    return
  }
  const res = await addViolationApi(currentStudentId.value, violation.value.violationScore)
      if (res.code) {
        ElMessage.success('违纪添加成功')
        dialogVisible1.value = false
        currentStudentId.value = null
        search()
      }
      else {
        ElMessage.error(res.message)
      }
}

const deleteById = async (id) => {
  ElMessageBox.confirm('此操作将永久删除该员工, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // 删除学生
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
//记录勾选的学生的id
const selectedIds = ref([])
//复选框勾选发生变化时触发 - selection: 当前选中的记录 (数组)
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id);
}
//批量删除
const deleteByIds = () => {
  //弹出确认框
  ElMessageBox.confirm('您确认删除该学员吗?', '提示',
    { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
  ).then(async () => { //确认
    if (selectedIds.value && selectedIds.value.length > 0) {
      const result = await deleteApi(selectedIds.value);
      if (result.code) {
        ElMessage.success('删除成功');
        search();
      } else {
        ElMessage.error(result.msg);
      }
    } else {
      ElMessage.info('您没有选择任何要删除的数据');
    }
  }).catch(() => { //取消
    ElMessage.info('您已取消删除');
  })
}

</script>

<template>
  <h1>学员管理</h1>

  <!-- 搜索表单 -->
  <div class="container">
    <el-form :inline="true" :model="searchEmp" class="demo-form-inline">
      <el-form-item label="姓名">
        <el-input v-model="searchEmp.name" placeholder="请输入员工姓名" clearable style="width: 130px;" />
      </el-form-item>
      <el-form-item label="性别">
        <el-select v-model="searchEmp.gender" placeholder="请选择性别" clearable style="width: 120px;">
          <el-option label="男" value="1" />
          <el-option label="女" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="最高学历">
        <el-select v-model="searchEmp.degree" placeholder="请选择最高学历" clearable style="width: 160px;">
          <el-option label="初中" value="1" />
          <el-option label="高中" value="2" />
          <el-option label="大专" value="3" />
          <el-option label="本科" value="4" />
          <el-option label="硕士" value="5" />
          <el-option label="博士" value="6" />
        </el-select>
      </el-form-item>
      <el-form-item label="所属班级">
        <el-select v-model="searchEmp.clazzId" placeholder="请选择班级" clearable style="width: 200px;">
          <el-option v-for="clazz in clazzList" :key="clazz.id" :label="clazz.name" :value="clazz.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button type="info" @click="clear">重置</el-button>
      </el-form-item>
    </el-form>
  </div>

  <!-- 操作按钮 -->
  <div class="container">
    <el-button type="primary" @click="addStudent"><el-icon>
        <Plus />
      </el-icon>新增学员</el-button>
    <el-button type="danger" @click="deleteByIds"><el-icon>
        <Minus />
      </el-icon>批量删除</el-button>
  </div>

  <!-- 学生列表 -->
  <div class="container">
    <el-table :data="studentList" border style="width: 100%" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="40" align="center"></el-table-column>
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column prop="name" label="姓名" width="90" align="center" />
      <el-table-column prop="no" label="学号" width="120" align="center" />
      <el-table-column prop="clazzName" label="班级" width="140" align="center" />
      <el-table-column prop="gender" label="性别" width="80" align="center">
        <template #default="scope">
          {{ scope.row.gender === 1 ? '男' : '女' }}
        </template>
      </el-table-column>
      <el-table-column prop="phone" label="手机号" width="120" align="center" />
      <el-table-column prop="degree" label="最高学历" width="90" align="center">
        <template #default="scope">
          {{ scope.row.degree === 1 ? '初中' : (scope.row.degree === 2 ? '高中' : (scope.row.degree === 3 ? '大专' :
            (scope.row.degree === 4 ? '本科' : (scope.row.degree === 5 ? '硕士' : (scope.row.degree === 6 ? '博士' : '其他' ))))) }}
        </template>
      </el-table-column>
      <el-table-column prop="violationCount" label="违纪次数" width="90" align="center" />
      <el-table-column prop="violationScore" label="违纪扣分" width="90" align="center" />
      <el-table-column prop="updateTime" label="最后操作时间" width="120" align="center" />
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-button type="primary" size="small" @click="edit(scope.row.id)"><el-icon>
              <EditPen />
            </el-icon>编辑</el-button>
          <el-button type="warning" size="small" @click="addviolation(scope.row.id)"><el-icon>
              <EditPen />
            </el-icon>违纪</el-button>
          <el-button type="danger" size="small" @click="deleteById(scope.row.id)"><el-icon>
              <DeleteFilled />
            </el-icon>删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <!-- 分页 -->
  <div class="container">
    <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize" :page-sizes="[5, 10, 20, 50]"
      :background="background" layout="->,total, sizes, prev, pager, next, jumper" :total="total"
      @size-change="handleSizeChange" @current-change="handleCurrentChange" />
  </div>

  <!-- 新增/修改员工的对话框 -->
  <el-dialog v-model="dialogVisible" :title="dialogTitle">
    <el-form ref="studentFormRef" :model="student" label-width="80px" :rules="rules">
      <!-- 基本信息 -->
      <!-- 第一行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="姓名" prop="name">
            <el-input v-model="student.name" placeholder="请输入学员姓名"></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="学号" prop="no">
            <el-input v-model="student.no" placeholder="请输入学员学号"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 第二行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="性别" prop="gender">
            <el-select v-model="student.gender" placeholder="请选择性别" style="width: 100%;">
              <el-option v-for="g in genders" :key="g.value" :label="g.name" :value="g.value"></el-option>
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="student.phone" placeholder="请输入学员手机号"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 第三行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="身份证号" prop="idCard">
            <el-input v-model="student.idCard" placeholder="请输入学员身份证号"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否在读" prop="isCollege">
            <el-select v-model="student.isCollege" placeholder="请选择是否在读" style="width: 100%;">
              <el-option v-for="g in iscollege" :key="g.value" :label="g.name" :value="g.value"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 第四行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="联系地址" prop="address">
            <el-input v-model="student.address" placeholder="请输入学员联系地址"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最高学历" prop="degree">
            <el-select v-model="student.degree" placeholder="请选择最高学历" style="width: 100%;">
              <el-option v-for="d in degrees" :key="d.value" :label="d.name" :value="d.value"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 第五行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="毕业时间" prop="graduationDate">
            <el-date-picker v-model="student.graduationDate" type="date" style="width: 100%;" placeholder="选择日期"
              format="YYYY-MM-DD" value-format="YYYY-MM-DD"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属班级" prop="clazzId">
            <el-select v-model="student.clazzId" placeholder="请选择班级" style="width: 100%;">
              <el-option v-for="d in clazzList" :key="d.id" :label="d.name" :value="d.id"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <!-- 底部按钮 -->
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </span>
    </template>

  </el-dialog>

  <!-- 添加违纪弹窗 -->
  <el-dialog v-model="dialogVisible1" :title="dialogTitle1" width="500">
    <el-form :model="violation" :rules="rules" label-width="80px">
      <el-form-item label="违纪扣分" :label-width="formLabelWidth" prop="violationScore">
        <el-input v-model="violation.violationScore" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible1 = false">取消</el-button>
        <el-button type="primary" @click="saveviolation">
          确认
        </el-button>
      </div>
    </template>
  </el-dialog>

</template>

<style scoped>
.container {
  margin: 10px 0px;
}
</style>