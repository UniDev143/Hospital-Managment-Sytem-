import apiClient from './apiClient'

const endpoints = {
  departments: '/api/ems/departments',
  employeeProfiles: '/api/ems/employee-profiles',
  shifts: '/api/ems/shifts',
  shiftAssignments: '/api/ems/shift-assignments',
  attendances: '/api/ems/attendances',
  salaryStructures: '/api/ems/salary-structures',
  payrollRecords: '/api/ems/payroll-records',
}

export const emsApi = {
  endpoints,
  async list(resource, params = {}) {
    const { data } = await apiClient.get(endpoints[resource], { params })
    return data
  },
  async getById(resource, id) {
    const { data } = await apiClient.get(`${endpoints[resource]}/${id}`)
    return data
  },
  async create(resource, payload) {
    const { data } = await apiClient.post(endpoints[resource], payload)
    return data
  },
  async update(resource, id, payload) {
    const { data } = await apiClient.put(`${endpoints[resource]}/${id}`, payload)
    return data
  },
  async remove(resource, id) {
    const { data } = await apiClient.delete(`${endpoints[resource]}/${id}`)
    return data
  },
}

export default emsApi