import request from "@/utils/request";

// 统计各个职位的员工人数
export const queryEmpJobDataApi = () => request.get('/report/empJobData');

// 统计员工性别信息
export const queryEmpGenderDataApi = () => request.get('/report/empGenderData');

// 统计学生学历信息
export const queryStudentDegreeDataApi = () => request.get('/report/studentDegreeData');

// 统计各个班级人数
export const queryStudentCountDataApi = () => request.get('/report/studentCountData');
