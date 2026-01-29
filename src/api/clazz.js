import request from "@/utils/request";

//查询所有班级
export const queryPageApi = (name, begin, end, page, pageSize) =>
    request.get(`/clazzs?name=${name}&begin=${begin}&end=${end}&page=${page}&pageSize=${pageSize}`);

//查询班级
export const queryInfoApi = (id) => request.get(`/clazzs/${id}`);

//添加班级
export const addApi = (clazz) => request.post('/clazzs', clazz);

//删除班级
export const deleteApi = (id) => request.delete(`/clazzs/${id}`);

//修改班级
export const updateApi = (clazz) => request.put(`/clazzs`, clazz);


