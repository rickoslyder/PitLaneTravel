import type { AnyEndpoint } from "@/lib/api/v1/endpoint"
import { getExchangeRate } from "@/lib/api/v1/exchange-rate"
import { getCircuitGrandstands } from "@/lib/api/v1/grandstands"
import {
  getRace,
  getRacePacking,
  getRacePracticalities,
  listRaces
} from "@/lib/api/v1/races"
import { getRaceWeather } from "@/lib/api/v1/weather"

/** Every documented endpoint, in the order the OpenAPI document lists them. */
export const API_ENDPOINTS = [
  listRaces,
  getRace,
  getRacePracticalities,
  getRacePacking,
  getRaceWeather,
  getExchangeRate,
  getCircuitGrandstands
] as unknown as AnyEndpoint[]
