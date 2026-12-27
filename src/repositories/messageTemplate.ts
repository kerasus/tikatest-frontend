import BaseAPI from './BaseAPI'

export type MessageTemplateVariable = {
  key: string
  label: string
  example?: string | null
}

export type MessageTemplateType = {
  id: number | null
  school_id: number | null
  school?: { id: number; name: string } | null
  key: string
  title: string
  description: string | null
  channel: string
  message_title: string | null
  body: string
  action_text: string | null
  action_url_template: string | null
  variables: MessageTemplateVariable[]
  is_active: boolean
  is_system: boolean
  created_at?: string | null
  updated_at?: string | null
}

export type BaleAdminUser = {
  id: number
  first_name: string | null
  last_name: string | null
  username: string
  bale_username: string | null
  bale_chat_id: string
}

export type SendTestTemplatePayload = {
  admin_user_id: number
  school_id?: number | null
  variables?: Record<string, string>
}

export type SendTestTemplateResponse = {
  sent: boolean
  admin: {
    id: number
    first_name: string | null
    last_name: string | null
    username: string
    bale_username: string | null
  }
  rendered: {
    title: string
    body: string
    action_text: string | null
    action_url: string | null
  }
  channel_result: Record<string, unknown>
}

export default class MessageTemplateAPI extends BaseAPI<MessageTemplateType> {
  constructor () {
    super('/message-templates')
    this.defaultObject = {
      id: null,
      school_id: null,
      key: '',
      title: '',
      description: null,
      channel: 'bale',
      message_title: null,
      body: '',
      action_text: null,
      action_url_template: null,
      variables: [],
      is_active: true,
      is_system: false
    }
    this.endpoints = {
      ...this.endpoints,
      baleAdmins: `${this.baseEndpoint}/bale-admins`,
      sendTest: (id: number) => `${this.baseEndpoint}/${id}/send-test`
    }
  }

  async getBaleAdmins (): Promise<BaleAdminUser[]> {
    const response = await this.getAxiosInstanceWithToken().get(this.endpoints.baleAdmins)
    return response.data
  }

  async sendTest (id: number, payload: SendTestTemplatePayload): Promise<SendTestTemplateResponse> {
    const response = await this.getAxiosInstanceWithToken().post(this.endpoints.sendTest(id), payload)
    return response.data
  }
}

export const messageTemplate = new MessageTemplateAPI()
