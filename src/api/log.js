import request from "@/utils/request";

//查询所有日志
export const queryPageApi = (page, pageSize) =>request.get(`/logs?page=${page}&pageSize=${pageSize}`);
