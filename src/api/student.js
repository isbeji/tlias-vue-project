import request from "@/utils/request";

//查询所有员工
export const queryPageApi = (name, gender, degree, clazzId, page, pageSize) =>
    request.get(`/students?name=${name}&gender=${gender}&degree=${degree}&clazzId=${clazzId}&page=${page}&pageSize=${pageSize}`);

//查询员工
export const queryInfoApi = (id) => request.get(`/students/${id}`);

//添加员工
export const addApi = (student) => request.post('/students', student);

//删除员工
export const deleteApi = (ids) => request.delete(`/students?ids=${ids}`);

//修改员工
export const updateApi = (student) => request.put(`/students`, student);

//违纪
export const addViolationApi = (id, score) => request.put(`/students/violation/${id}/${score}`);
