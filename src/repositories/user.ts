import BaseAPI from './BaseAPI'
import type { AxiosResponse } from 'axios'
import type { SchoolType } from 'src/repositories/school'
import type { TermEnrollmentType } from 'src/repositories/termEnrollment'

export type UserRolesForPathType = 'admin' | 'manager' | 'teacher' | 'student' | 'staff'
export type UserRolesType = 'Admin' | 'Manager' | 'Teacher' | 'Student' | 'Staff'

export const userRoleOptions = [
  { label: 'مدیرکل', value: 'admin' },
  { label: 'مدیر', value: 'manager' },
  { label: 'معلم', value: 'teacher' },
  { label: 'دانش آموز', value: 'student' },
  { label: 'کارمند', value: 'staff' }
]

export type RoleType = {
  id: number | null;
  name: string | null;
  label: string | null;
  guard_name: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export type UserSchoolType = {
  id: number | null;
  code: string | null;
  name: string | null;
  address: string | null;
  website: string | null;
  logo: string | null;
  type: 'school' | 'institute' | null;
  account_url: string | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
  pivot: {
    role: string | null;
  };
}

export interface UserSchoolPivoteType extends SchoolType {
  pivot: {
      id: number;
      user_id: number;
      school_id: number;
      personnel_code: string | null;
      is_active: boolean | null;
      joined_at: string | null;
      left_at: string | null;
      created_at: string | null;
      updated_at: string | null;
  }
}

export interface UserType {
  id: number | null;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  username: string | null;
  mobile: string | null;
  bale_chat_id: string | null;
  bale_username: string | null;
  national_id: string | null;
  schools: UserSchoolPivoteType[];
  term_enrollments: TermEnrollmentType[];
  roles_list: string[];
  roles: RoleType[];
  permissions_list: string[]
  email_verified_at: string | null;
  mobile_verified_at: string | null;
  birth_date: string | null;
  address: string | null;
  description: string | null;
  picture: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export function getUserRoleLabel (roleName: string): string {
  const targetRole = userRoleOptions.find((item)=>item.value === roleName)
  if (targetRole) {
    return targetRole.label
  }

  return roleName
}

export default class UserAPI extends BaseAPI<UserType> {
  constructor () {
    super('/users')
    this.defaultObject = {
      id: null,
      first_name: null,
      last_name: null,
      email: null,
      username: null,
      national_id: null,
      mobile: null,
      bale_chat_id: null,
      bale_username: null,
      roles: [],
      roles_list: [],
      permissions_list: [],
      schools: [],
      term_enrollments: [],
      email_verified_at: null,
      mobile_verified_at: null,
      birth_date: null,
      address: null,
      description: null,
      picture: null,
      created_at: null,
      updated_at: null
    }
    this.endpoints = {
      ...this.endpoints,
      me: `${this.baseEndpoint}/me`,
      assignRole: (userId: number) => `${this.baseEndpoint}/${userId}/assign-role`,
      removeRole: (userId: number) => `${this.baseEndpoint}/${userId}/remove-role`,
      resetPassword: (userId: number) => `${this.baseEndpoint}/${userId}/reset-password`,
      getSchools: (userId: number) => `${this.baseEndpoint}/${userId}/schools`,
      assignSchool: (userId: number) => `${this.baseEndpoint}/${userId}/schools`,
      removeSchool: (userId: number) => `${this.baseEndpoint}/${userId}/schools`,
      getByRole: (role: string) => `${this.baseEndpoint}/role/${role}`
    }
  }

  async assignRole (userId: number, role: string): Promise<{ message: string, data: { user: UserType }}> {
    try {
      const response: AxiosResponse<{ message: string, data: { user: UserType }}> = await this.getAxiosInstanceWithToken()
        .post(this.endpoints.assignRole(userId), { role })
      return response.data
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message)
      } else {
        throw new Error('An unknown error occurred on updateBalance')
      }
    }
  }

  async removeRole (userId: number, role: string): Promise<{ message: string, data: { user: UserType }}> {
    try {
      const response: AxiosResponse<{ message: string, data: { user: UserType }}> = await this.getAxiosInstanceWithToken()
        .post(this.endpoints.removeRole(userId), { role })
      return response.data
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message)
      } else {
        throw new Error('An unknown error occurred on updateBalance')
      }
    }
  }

  async getSchools (userId: number): Promise<UserSchoolType[]> {
    try {
      const response = await this.getAxiosInstanceWithToken().get(this.endpoints.getSchools(userId))
      return response.data || []
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message)
      } else {
        throw new Error('An unknown error occurred on getSchools')
      }
    }
  }

  async me (): Promise<UserType> {
    const response = await this.getAxiosInstanceWithToken().get(this.endpoints.me)
    return response.data
  }

  async assignSchool (userId: number, schoolId: number, role?: string): Promise<{ message: string, data: { user: UserType }}> {
    try {
      const payload: any = { school_id: schoolId }
      if (role) {
        payload.role = role
      }
      const response: AxiosResponse<{ message: string, data: { user: UserType }}> = await this.getAxiosInstanceWithToken()
        .post(this.endpoints.assignSchool(userId), payload)
      return response.data
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message)
      } else {
        throw new Error('An unknown error occurred on assignSchool')
      }
    }
  }

  async removeSchool (userId: number, schoolId: number): Promise<{ message: string, data: { user: UserType }}> {
    try {
      const response: AxiosResponse<{ message: string, data: { user: UserType }}> = await this.getAxiosInstanceWithToken()
        .delete(this.endpoints.removeSchool(userId), { data: { school_id: schoolId } })
      return response.data
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message)
      } else {
        throw new Error('An unknown error occurred on removeSchool')
      }
    }
  }

  async getByRole (role: string): Promise<UserType[]> {
    try {
      const response = await this.getAxiosInstanceWithToken().get(this.endpoints.getByRole(role))
      return response.data || []
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message)
      } else {
        throw new Error('An unknown error occurred on getByRole')
      }
    }
  }

  async resetPassword (
    userId: number,
    payload: { new_password: string; new_password_confirmation: string }
  ): Promise<{ message: string }> {
    const response = await this.getAxiosInstanceWithToken()
      .post(this.endpoints.resetPassword(userId), payload)
    return response.data
  }
}

export const user = new UserAPI()
