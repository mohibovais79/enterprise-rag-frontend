import { Configuration, FrontendApi } from "@ory/client"
const ory = new FrontendApi(
    new Configuration({
        // The base path of your Ory Kratos public API
        // For local development, this is usually localhost:4433
        basePath: "http://127.0.0.1:4433",

        // We will use cookies for session management
        baseOptions: {
            withCredentials: true,
        },
    })
)

export default ory