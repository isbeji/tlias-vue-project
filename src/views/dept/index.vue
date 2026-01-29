<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage ,ElMessageBox} from 'element-plus'
import { queryAllApi, addApi, deleteApi, updateApi, queryByIdApi } from "@/api/dept";

const deptList = ref([])

const search = async () => {
  const res = await queryAllApi();
  if (res.code) {
    deptList.value = res.data;
  }
}

onMounted(() => {
  search();
})

const dialogFormVisible = ref(false)
const formTitle = ref('')
const dept = ref({ name: '' })
const addDept = () => {
  dept.value = { name: '' }
  dialogFormVisible.value = true
  formTitle.value = '添加部门'
  if (deptFormRef.value) {
    deptFormRef.value.resetFields()
  }
}
const save = async () => {
  if (!deptFormRef.value) {
    return
  }
  deptFormRef.value.validate(async (valid) => {
    if (valid) {
      // 表单验证通过，执行保存操作
      let res;
      if (dept.value.id) {
        res = await updateApi(dept.value);
      }
      else {
        res = await addApi(dept.value);
      }
      if (res.code) {
        ElMessage.success("操作成功")
        dialogFormVisible.value = false;
        search();
      }
      else {
        ElMessage.error(res.message)
      }
    } else {
      // 表单验证不通过，提示用户输入正确信息
      ElMessage.error('表单验证不通过');
    }
  });

}

const rules = ref({
  name: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
    { min: 2, max: 10, message: '部门名称长度应为 2 到 10 个字符', trigger: 'blur' },
  ],
})
const deptFormRef = ref();

const editDept = async (id) => {
  const res = await queryByIdApi(id);
  if (res.code) {
    dept.value = res.data;
    formTitle.value = '编辑部门'
    dialogFormVisible.value = true

    if (deptFormRef.value) {
      deptFormRef.value.resetFields()
    }
  }
}

const deleteDept = (id) => {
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
  <h1>部门管理</h1>

  <div class="container">
    <el-button type="primary" @click="addDept" style="float: right;"><el-icon>
        <Plus />
      </el-icon>添加部门</el-button><br><br>
  </div>
  
  <div class="container">
    <el-table :data="deptList" border style="width: 100%">
      <el-table-column type="index" label="序号" width="100" align="center" />
      <el-table-column prop="name" label="部门名称" width="260" align="center" />
      <el-table-column prop="updateTime" label="最后操作时间" width="300" align="center" />
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-button type="primary" size="small" @click="editDept(scope.row.id)"><el-icon>
              <EditPen />
            </el-icon>编辑</el-button>
          <el-button type="danger" size="small" @click="deleteDept(scope.row.id)"><el-icon>
              <DeleteFilled />
            </el-icon>删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <!-- 添加部门弹窗 -->
  <el-dialog v-model="dialogFormVisible" :title="formTitle" width="500">
    <el-form :model="dept" :rules="rules" ref="deptFormRef">
      <el-form-item label="部门名称" :label-width="formLabelWidth" prop="name">
        <el-input v-model="dept.name" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="save">
          确认
        </el-button>
      </div>
    </template>
  </el-dialog>

</template>
.container {
margin: 10px,10px;
}
<style scoped></style>
