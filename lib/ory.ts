import { Configuration, FrontendApi } from "@ory/client"
const ory = new FrontendApi(
    new Configuration({
        // The base path of your Ory Kratos public API
        // For local development, this is usually localhost:4433
        basePath: "http://localhost:4000",

        // We will use cookies for session management
        baseOptions: {
            withCredentials: true,
        },
    })
)

export default ory