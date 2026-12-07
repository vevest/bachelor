import type { accommodation } from "./accommodation.type"
import type { language } from "./language.type"


export type user = {
    language:language,
    searchingFor:accommodation[]
}
