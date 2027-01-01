
import VapiModule from '@vapi-ai/web'

const Vapi = VapiModule.default ?? VapiModule

const vapi = new Vapi(
  import.meta.env.VITE_VAPI_PUBLIC_KEY_NEW
)

export default vapi
