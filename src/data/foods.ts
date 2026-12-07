/**
 * Alimentos básicos por 100 g. Fuente: USDA FoodData Central, SR Legacy (abril 2018), dominio público.
 * El id lleva el fdc_id del USDA; las porciones caseras salen de su tabla food_portion.
 * Generado a partir del CSV oficial; no editar a mano los valores.
 */
import type { FoodGroup } from '../types'

export interface BaseFood {
  id: string
  name: string
  group: FoodGroup
  kcal: number
  p: number
  c: number
  f: number
  fib?: number
  portions?: { label: string; g: number }[]
}

export const BASE_FOODS: BaseFood[] = [
 {
  "id": "usda-171077",
  "name": "Pechuga de pollo, cruda",
  "group": "carne",
  "kcal": 120,
  "p": 22.5,
  "c": 0.0,
  "f": 2.6
 },
 {
  "id": "usda-171477",
  "name": "Pechuga de pollo, asada",
  "group": "carne",
  "kcal": 165,
  "p": 31.0,
  "c": 0.0,
  "f": 3.6
 },
 {
  "id": "usda-173627",
  "name": "Muslo de pollo sin piel, crudo",
  "group": "carne",
  "kcal": 121,
  "p": 19.7,
  "c": 0.0,
  "f": 4.1
 },
 {
  "id": "usda-172388",
  "name": "Muslo de pollo sin piel, asado",
  "group": "carne",
  "kcal": 179,
  "p": 24.8,
  "c": 0.0,
  "f": 8.2
 },
 {
  "id": "usda-174515",
  "name": "Pechuga de pavo, cruda",
  "group": "carne",
  "kcal": 114,
  "p": 23.3,
  "c": 0.0,
  "f": 2.3
 },
 {
  "id": "usda-172941",
  "name": "Fiambre de pavo (pechuga)",
  "group": "carne",
  "kcal": 106,
  "p": 14.8,
  "c": 2.2,
  "f": 3.8,
  "portions": [
   {
    "label": "1 loncha",
    "g": 16
   }
  ]
 },
 {
  "id": "usda-174030",
  "name": "Ternera picada 90/10, cruda",
  "group": "carne",
  "kcal": 176,
  "p": 20.0,
  "c": 0.0,
  "f": 10.0
 },
 {
  "id": "usda-171793",
  "name": "Ternera picada 90/10, a la plancha",
  "group": "carne",
  "kcal": 204,
  "p": 25.2,
  "c": 0.0,
  "f": 10.7
 },
 {
  "id": "usda-174036",
  "name": "Ternera picada 80/20, cruda",
  "group": "carne",
  "kcal": 254,
  "p": 17.2,
  "c": 0.0,
  "f": 20.0
 },
 {
  "id": "usda-171798",
  "name": "Ternera picada 80/20, a la plancha",
  "group": "carne",
  "kcal": 246,
  "p": 24.0,
  "c": 0.0,
  "f": 15.9
 },
 {
  "id": "usda-174763",
  "name": "Filete de ternera magro, crudo",
  "group": "carne",
  "kcal": 135,
  "p": 21.9,
  "c": 0.0,
  "f": 4.6
 },
 {
  "id": "usda-173118",
  "name": "Filete de ternera magro, a la plancha",
  "group": "carne",
  "kcal": 187,
  "p": 29.5,
  "c": 0.0,
  "f": 6.7
 },
 {
  "id": "usda-168249",
  "name": "Solomillo de cerdo, crudo",
  "group": "carne",
  "kcal": 109,
  "p": 20.9,
  "c": 0.0,
  "f": 2.2
 },
 {
  "id": "usda-168250",
  "name": "Solomillo de cerdo, asado",
  "group": "carne",
  "kcal": 143,
  "p": 26.2,
  "c": 0.0,
  "f": 3.5
 },
 {
  "id": "usda-168263",
  "name": "Lomo de cerdo, crudo",
  "group": "carne",
  "kcal": 123,
  "p": 23.8,
  "c": 0.0,
  "f": 3.1
 },
 {
  "id": "usda-168285",
  "name": "Chuleta de cerdo, a la plancha",
  "group": "carne",
  "kcal": 162,
  "p": 30.0,
  "c": 0.0,
  "f": 4.7
 },
 {
  "id": "usda-168322",
  "name": "Bacon, frito",
  "group": "carne",
  "kcal": 468,
  "p": 33.9,
  "c": 1.7,
  "f": 35.1,
  "portions": [
   {
    "label": "1 loncha",
    "g": 11.5
   }
  ]
 },
 {
  "id": "usda-173864",
  "name": "Jamón cocido",
  "group": "carne",
  "kcal": 164,
  "p": 16.6,
  "c": 3.6,
  "f": 8.8,
  "fib": 1.3,
  "portions": [
   {
    "label": "1 loncha",
    "g": 28
   }
  ]
 },
 {
  "id": "usda-171631",
  "name": "Salchicha de cerdo, cruda",
  "group": "carne",
  "kcal": 290,
  "p": 13.9,
  "c": 3.0,
  "f": 24.3,
  "portions": [
   {
    "label": "1 salchicha",
    "g": 101
   }
  ]
 },
 {
  "id": "usda-173859",
  "name": "Chorizo",
  "group": "carne",
  "kcal": 296,
  "p": 13.6,
  "c": 3.8,
  "f": 25.1,
  "portions": [
   {
    "label": "1 ristra corta",
    "g": 60
   }
  ]
 },
 {
  "id": "usda-172938",
  "name": "Salami",
  "group": "carne",
  "kcal": 407,
  "p": 22.6,
  "c": 1.6,
  "f": 33.7,
  "portions": [
   {
    "label": "1 loncha",
    "g": 10
   }
  ]
 },
 {
  "id": "usda-171287",
  "name": "Huevo entero, crudo",
  "group": "huevo",
  "kcal": 143,
  "p": 12.6,
  "c": 0.7,
  "f": 9.5,
  "portions": [
   {
    "label": "1 huevo L",
    "g": 50
   },
   {
    "label": "1 huevo M",
    "g": 44
   }
  ]
 },
 {
  "id": "usda-173424",
  "name": "Huevo cocido",
  "group": "huevo",
  "kcal": 155,
  "p": 12.6,
  "c": 1.1,
  "f": 10.6,
  "portions": [
   {
    "label": "1 huevo L",
    "g": 50
   }
  ]
 },
 {
  "id": "usda-173423",
  "name": "Huevo frito",
  "group": "huevo",
  "kcal": 196,
  "p": 13.6,
  "c": 0.8,
  "f": 14.8,
  "portions": [
   {
    "label": "1 huevo L",
    "g": 46
   }
  ]
 },
 {
  "id": "usda-172187",
  "name": "Huevos revueltos",
  "group": "huevo",
  "kcal": 149,
  "p": 10.0,
  "c": 1.6,
  "f": 11.0,
  "portions": [
   {
    "label": "1 huevo L",
    "g": 61
   }
  ]
 },
 {
  "id": "usda-172183",
  "name": "Clara de huevo",
  "group": "huevo",
  "kcal": 52,
  "p": 10.9,
  "c": 0.7,
  "f": 0.2,
  "portions": [
   {
    "label": "1 clara L",
    "g": 33
   }
  ]
 },
 {
  "id": "usda-172184",
  "name": "Yema de huevo",
  "group": "huevo",
  "kcal": 322,
  "p": 15.9,
  "c": 3.6,
  "f": 26.5,
  "portions": [
   {
    "label": "1 yema L",
    "g": 17
   }
  ]
 },
 {
  "id": "usda-175167",
  "name": "Salmón, crudo",
  "group": "pescado",
  "kcal": 208,
  "p": 20.4,
  "c": 0.0,
  "f": 13.4
 },
 {
  "id": "usda-175168",
  "name": "Salmón, al horno",
  "group": "pescado",
  "kcal": 206,
  "p": 22.1,
  "c": 0.0,
  "f": 12.3
 },
 {
  "id": "usda-173709",
  "name": "Atún en lata al natural",
  "group": "pescado",
  "kcal": 86,
  "p": 19.4,
  "c": 0.0,
  "f": 1.0,
  "portions": [
   {
    "label": "1 lata escurrida",
    "g": 165
   }
  ]
 },
 {
  "id": "usda-173708",
  "name": "Atún en lata en aceite",
  "group": "pescado",
  "kcal": 198,
  "p": 29.1,
  "c": 0.0,
  "f": 8.2,
  "portions": [
   {
    "label": "1 lata escurrida",
    "g": 171
   }
  ]
 },
 {
  "id": "usda-171955",
  "name": "Bacalao, crudo",
  "group": "pescado",
  "kcal": 82,
  "p": 17.8,
  "c": 0.0,
  "f": 0.7
 },
 {
  "id": "usda-171956",
  "name": "Bacalao, al horno",
  "group": "pescado",
  "kcal": 105,
  "p": 22.8,
  "c": 0.0,
  "f": 0.9
 },
 {
  "id": "usda-175179",
  "name": "Gambas, crudas",
  "group": "pescado",
  "kcal": 85,
  "p": 20.1,
  "c": 0.0,
  "f": 0.5
 },
 {
  "id": "usda-175180",
  "name": "Gambas, cocidas",
  "group": "pescado",
  "kcal": 99,
  "p": 24.0,
  "c": 0.2,
  "f": 0.3
 },
 {
  "id": "usda-175139",
  "name": "Sardinas en aceite",
  "group": "pescado",
  "kcal": 208,
  "p": 24.6,
  "c": 0.0,
  "f": 11.4,
  "portions": [
   {
    "label": "1 lata",
    "g": 92
   }
  ]
 },
 {
  "id": "usda-175119",
  "name": "Caballa, cruda",
  "group": "pescado",
  "kcal": 205,
  "p": 18.6,
  "c": 0.0,
  "f": 13.9
 },
 {
  "id": "usda-173717",
  "name": "Trucha, cruda",
  "group": "pescado",
  "kcal": 141,
  "p": 19.9,
  "c": 0.0,
  "f": 6.2
 },
 {
  "id": "usda-175176",
  "name": "Tilapia, cruda",
  "group": "pescado",
  "kcal": 96,
  "p": 20.1,
  "c": 0.0,
  "f": 1.7
 },
 {
  "id": "usda-174216",
  "name": "Mejillones, crudos",
  "group": "pescado",
  "kcal": 86,
  "p": 11.9,
  "c": 3.7,
  "f": 2.2
 },
 {
  "id": "usda-174223",
  "name": "Calamar, crudo",
  "group": "pescado",
  "kcal": 92,
  "p": 15.6,
  "c": 3.1,
  "f": 1.4
 },
 {
  "id": "usda-171265",
  "name": "Leche entera",
  "group": "lacteo",
  "kcal": 61,
  "p": 3.1,
  "c": 4.8,
  "f": 3.2,
  "portions": [
   {
    "label": "1 vaso (250 ml)",
    "g": 257
   }
  ]
 },
 {
  "id": "usda-171267",
  "name": "Leche semidesnatada",
  "group": "lacteo",
  "kcal": 50,
  "p": 3.3,
  "c": 4.8,
  "f": 2.0,
  "portions": [
   {
    "label": "1 vaso (250 ml)",
    "g": 258
   }
  ]
 },
 {
  "id": "usda-171269",
  "name": "Leche desnatada",
  "group": "lacteo",
  "kcal": 34,
  "p": 3.4,
  "c": 5.0,
  "f": 0.1,
  "portions": [
   {
    "label": "1 vaso (250 ml)",
    "g": 258
   }
  ]
 },
 {
  "id": "usda-171284",
  "name": "Yogur natural entero",
  "group": "lacteo",
  "kcal": 61,
  "p": 3.5,
  "c": 4.7,
  "f": 3.2,
  "portions": [
   {
    "label": "1 yogur (170 g)",
    "g": 170
   }
  ]
 },
 {
  "id": "usda-170887",
  "name": "Yogur natural desnatado",
  "group": "lacteo",
  "kcal": 56,
  "p": 5.7,
  "c": 7.7,
  "f": 0.2,
  "portions": [
   {
    "label": "1 yogur (170 g)",
    "g": 170
   }
  ]
 },
 {
  "id": "usda-171304",
  "name": "Yogur griego natural",
  "group": "lacteo",
  "kcal": 97,
  "p": 9.0,
  "c": 4.0,
  "f": 5.0
 },
 {
  "id": "usda-170894",
  "name": "Yogur griego desnatado",
  "group": "lacteo",
  "kcal": 59,
  "p": 10.2,
  "c": 3.6,
  "f": 0.4
 },
 {
  "id": "usda-172182",
  "name": "Requesón / cottage",
  "group": "lacteo",
  "kcal": 81,
  "p": 10.4,
  "c": 4.8,
  "f": 2.3
 },
 {
  "id": "usda-172223",
  "name": "Queso fresco",
  "group": "lacteo",
  "kcal": 299,
  "p": 18.1,
  "c": 3.0,
  "f": 23.8
 },
 {
  "id": "usda-170845",
  "name": "Queso mozzarella",
  "group": "lacteo",
  "kcal": 299,
  "p": 22.2,
  "c": 2.4,
  "f": 22.1
 },
 {
  "id": "usda-170899",
  "name": "Queso cheddar",
  "group": "lacteo",
  "kcal": 410,
  "p": 24.2,
  "c": 2.1,
  "f": 33.8,
  "portions": [
   {
    "label": "1 loncha",
    "g": 21
   }
  ]
 },
 {
  "id": "usda-170848",
  "name": "Queso parmesano",
  "group": "lacteo",
  "kcal": 392,
  "p": 35.8,
  "c": 3.2,
  "f": 25.0
 },
 {
  "id": "usda-171241",
  "name": "Queso gouda",
  "group": "lacteo",
  "kcal": 356,
  "p": 24.9,
  "c": 2.2,
  "f": 27.4
 },
 {
  "id": "usda-173419",
  "name": "Queso edam",
  "group": "lacteo",
  "kcal": 357,
  "p": 25.0,
  "c": 1.4,
  "f": 28.6
 },
 {
  "id": "usda-173418",
  "name": "Queso de untar",
  "group": "lacteo",
  "kcal": 350,
  "p": 6.2,
  "c": 5.5,
  "f": 34.4,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 14.5
   }
  ]
 },
 {
  "id": "usda-173420",
  "name": "Queso feta",
  "group": "lacteo",
  "kcal": 265,
  "p": 14.2,
  "c": 3.9,
  "f": 21.5
 },
 {
  "id": "usda-173430",
  "name": "Mantequilla",
  "group": "grasa",
  "kcal": 717,
  "p": 0.8,
  "c": 0.1,
  "f": 81.1,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 14.2
   }
  ]
 },
 {
  "id": "usda-170858",
  "name": "Nata para cocinar",
  "group": "lacteo",
  "kcal": 292,
  "p": 2.2,
  "c": 3.0,
  "f": 30.9,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 15
   }
  ]
 },
 {
  "id": "usda-172446",
  "name": "Bebida de soja",
  "group": "lacteo",
  "kcal": 54,
  "p": 3.3,
  "c": 6.3,
  "f": 1.8,
  "fib": 0.6,
  "portions": [
   {
    "label": "1 vaso (250 ml)",
    "g": 255
   }
  ]
 },
 {
  "id": "usda-172475",
  "name": "Tofu firme",
  "group": "legumbre",
  "kcal": 144,
  "p": 17.3,
  "c": 2.8,
  "f": 8.7,
  "fib": 2.3
 },
 {
  "id": "usda-168877",
  "name": "Arroz blanco, crudo",
  "group": "cereal",
  "kcal": 365,
  "p": 7.1,
  "c": 80.0,
  "f": 0.7,
  "fib": 1.3
 },
 {
  "id": "usda-168878",
  "name": "Arroz blanco, cocido",
  "group": "cereal",
  "kcal": 130,
  "p": 2.7,
  "c": 28.2,
  "f": 0.3,
  "fib": 0.4
 },
 {
  "id": "usda-169703",
  "name": "Arroz integral, crudo",
  "group": "cereal",
  "kcal": 367,
  "p": 7.5,
  "c": 76.2,
  "f": 3.2,
  "fib": 3.6
 },
 {
  "id": "usda-169704",
  "name": "Arroz integral, cocido",
  "group": "cereal",
  "kcal": 123,
  "p": 2.7,
  "c": 25.6,
  "f": 1.0,
  "fib": 1.6
 },
 {
  "id": "usda-169736",
  "name": "Pasta, cruda",
  "group": "cereal",
  "kcal": 371,
  "p": 13.0,
  "c": 74.7,
  "f": 1.5,
  "fib": 3.2
 },
 {
  "id": "usda-169737",
  "name": "Pasta, cocida",
  "group": "cereal",
  "kcal": 158,
  "p": 5.8,
  "c": 30.9,
  "f": 0.9,
  "fib": 1.8
 },
 {
  "id": "usda-169738",
  "name": "Pasta integral, cruda",
  "group": "cereal",
  "kcal": 352,
  "p": 13.9,
  "c": 73.4,
  "f": 2.9,
  "fib": 9.2
 },
 {
  "id": "usda-168910",
  "name": "Pasta integral, cocida",
  "group": "cereal",
  "kcal": 149,
  "p": 6.0,
  "c": 30.1,
  "f": 1.7,
  "fib": 3.9
 },
 {
  "id": "usda-173904",
  "name": "Copos de avena",
  "group": "cereal",
  "kcal": 379,
  "p": 13.2,
  "c": 67.7,
  "f": 6.5,
  "fib": 10.1
 },
 {
  "id": "usda-174924",
  "name": "Pan blanco",
  "group": "cereal",
  "kcal": 266,
  "p": 8.8,
  "c": 49.4,
  "f": 3.3,
  "fib": 2.7,
  "portions": [
   {
    "label": "1 rebanada",
    "g": 29
   }
  ]
 },
 {
  "id": "usda-172688",
  "name": "Pan integral",
  "group": "cereal",
  "kcal": 252,
  "p": 12.4,
  "c": 42.7,
  "f": 3.5,
  "fib": 6.0,
  "portions": [
   {
    "label": "1 rebanada",
    "g": 32
   }
  ]
 },
 {
  "id": "usda-172684",
  "name": "Pan de centeno",
  "group": "cereal",
  "kcal": 259,
  "p": 8.5,
  "c": 48.3,
  "f": 3.3,
  "fib": 5.8,
  "portions": [
   {
    "label": "1 rebanada",
    "g": 32
   }
  ]
 },
 {
  "id": "usda-172675",
  "name": "Baguette / pan francés",
  "group": "cereal",
  "kcal": 272,
  "p": 10.8,
  "c": 51.9,
  "f": 2.4,
  "fib": 2.2
 },
 {
  "id": "usda-175037",
  "name": "Tortilla de trigo",
  "group": "cereal",
  "kcal": 306,
  "p": 8.2,
  "c": 49.4,
  "f": 8.0,
  "fib": 3.5,
  "portions": [
   {
    "label": "1 tortilla",
    "g": 30
   }
  ]
 },
 {
  "id": "usda-168874",
  "name": "Quinoa, cruda",
  "group": "cereal",
  "kcal": 368,
  "p": 14.1,
  "c": 64.2,
  "f": 6.1,
  "fib": 7.0
 },
 {
  "id": "usda-168917",
  "name": "Quinoa, cocida",
  "group": "cereal",
  "kcal": 120,
  "p": 4.4,
  "c": 21.3,
  "f": 1.9,
  "fib": 2.8
 },
 {
  "id": "usda-169700",
  "name": "Cuscús, cocido",
  "group": "cereal",
  "kcal": 112,
  "p": 3.8,
  "c": 23.2,
  "f": 0.2,
  "fib": 1.4
 },
 {
  "id": "usda-168894",
  "name": "Harina de trigo",
  "group": "cereal",
  "kcal": 364,
  "p": 10.3,
  "c": 76.3,
  "f": 1.0,
  "fib": 2.7
 },
 {
  "id": "usda-174648",
  "name": "Corn flakes",
  "group": "cereal",
  "kcal": 384,
  "p": 5.9,
  "c": 88.0,
  "f": 0.9,
  "fib": 2.7
 },
 {
  "id": "usda-170250",
  "name": "Tortitas de arroz",
  "group": "cereal",
  "kcal": 387,
  "p": 8.2,
  "c": 81.5,
  "f": 2.8,
  "fib": 4.2
 },
 {
  "id": "usda-170026",
  "name": "Patata, cruda",
  "group": "tuberculo",
  "kcal": 77,
  "p": 2.0,
  "c": 17.5,
  "f": 0.1,
  "fib": 2.1,
  "portions": [
   {
    "label": "1 patata mediana",
    "g": 213
   }
  ]
 },
 {
  "id": "usda-170440",
  "name": "Patata cocida",
  "group": "tuberculo",
  "kcal": 86,
  "p": 1.7,
  "c": 20.0,
  "f": 0.1,
  "fib": 1.8,
  "portions": [
   {
    "label": "1 patata mediana",
    "g": 167
   }
  ]
 },
 {
  "id": "usda-170093",
  "name": "Patata al horno",
  "group": "tuberculo",
  "kcal": 93,
  "p": 2.5,
  "c": 21.1,
  "f": 0.1,
  "fib": 2.2,
  "portions": [
   {
    "label": "1 patata mediana",
    "g": 173
   }
  ]
 },
 {
  "id": "usda-170118",
  "name": "Patatas fritas (caseras)",
  "group": "tuberculo",
  "kcal": 168,
  "p": 2.7,
  "c": 28.7,
  "f": 5.2,
  "fib": 2.6
 },
 {
  "id": "usda-169677",
  "name": "Patatas fritas de bolsa",
  "group": "otros",
  "kcal": 532,
  "p": 6.4,
  "c": 53.8,
  "f": 34.0,
  "fib": 3.1
 },
 {
  "id": "usda-168482",
  "name": "Boniato, crudo",
  "group": "tuberculo",
  "kcal": 86,
  "p": 1.6,
  "c": 20.1,
  "f": 0.1,
  "fib": 3.0
 },
 {
  "id": "usda-168483",
  "name": "Boniato al horno",
  "group": "tuberculo",
  "kcal": 90,
  "p": 2.0,
  "c": 20.7,
  "f": 0.1,
  "fib": 3.3,
  "portions": [
   {
    "label": "1 boniato mediano",
    "g": 114
   }
  ]
 },
 {
  "id": "usda-172420",
  "name": "Lentejas, crudas",
  "group": "legumbre",
  "kcal": 352,
  "p": 24.6,
  "c": 63.4,
  "f": 1.1,
  "fib": 10.7
 },
 {
  "id": "usda-172421",
  "name": "Lentejas, cocidas",
  "group": "legumbre",
  "kcal": 116,
  "p": 9.0,
  "c": 20.1,
  "f": 0.4,
  "fib": 7.9
 },
 {
  "id": "usda-173756",
  "name": "Garbanzos, crudos",
  "group": "legumbre",
  "kcal": 378,
  "p": 20.5,
  "c": 63.0,
  "f": 6.0,
  "fib": 12.2
 },
 {
  "id": "usda-173801",
  "name": "Garbanzos cocidos / de bote",
  "group": "legumbre",
  "kcal": 138,
  "p": 7.0,
  "c": 22.9,
  "f": 2.5,
  "fib": 6.3
 },
 {
  "id": "usda-175203",
  "name": "Alubias blancas, cocidas",
  "group": "legumbre",
  "kcal": 139,
  "p": 9.7,
  "c": 25.1,
  "f": 0.3,
  "fib": 6.3
 },
 {
  "id": "usda-175194",
  "name": "Alubias rojas, cocidas",
  "group": "legumbre",
  "kcal": 127,
  "p": 8.7,
  "c": 22.8,
  "f": 0.5,
  "fib": 7.4
 },
 {
  "id": "usda-173735",
  "name": "Alubias negras, cocidas",
  "group": "legumbre",
  "kcal": 132,
  "p": 8.9,
  "c": 23.7,
  "f": 0.5,
  "fib": 8.7
 },
 {
  "id": "usda-170017",
  "name": "Guisantes",
  "group": "verdura",
  "kcal": 78,
  "p": 5.2,
  "c": 14.3,
  "f": 0.3,
  "fib": 4.5
 },
 {
  "id": "usda-168411",
  "name": "Edamame",
  "group": "legumbre",
  "kcal": 121,
  "p": 11.9,
  "c": 8.9,
  "f": 5.2,
  "fib": 5.2
 },
 {
  "id": "usda-174289",
  "name": "Hummus",
  "group": "legumbre",
  "kcal": 237,
  "p": 7.8,
  "c": 15.0,
  "f": 17.8,
  "fib": 5.5,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 15
   }
  ]
 },
 {
  "id": "usda-171688",
  "name": "Manzana",
  "group": "fruta",
  "kcal": 52,
  "p": 0.3,
  "c": 13.8,
  "f": 0.2,
  "fib": 2.4,
  "portions": [
   {
    "label": "1 manzana mediana",
    "g": 182
   }
  ]
 },
 {
  "id": "usda-173944",
  "name": "Plátano",
  "group": "fruta",
  "kcal": 89,
  "p": 1.1,
  "c": 22.8,
  "f": 0.3,
  "fib": 2.6,
  "portions": [
   {
    "label": "1 plátano mediano",
    "g": 118
   }
  ]
 },
 {
  "id": "usda-169097",
  "name": "Naranja",
  "group": "fruta",
  "kcal": 47,
  "p": 0.9,
  "c": 11.8,
  "f": 0.1,
  "fib": 2.4,
  "portions": [
   {
    "label": "1 naranja",
    "g": 131
   }
  ]
 },
 {
  "id": "usda-169105",
  "name": "Mandarina",
  "group": "fruta",
  "kcal": 53,
  "p": 0.8,
  "c": 13.3,
  "f": 0.3,
  "fib": 1.8,
  "portions": [
   {
    "label": "1 mandarina",
    "g": 88
   }
  ]
 },
 {
  "id": "usda-169118",
  "name": "Pera",
  "group": "fruta",
  "kcal": 57,
  "p": 0.4,
  "c": 15.2,
  "f": 0.1,
  "fib": 3.1,
  "portions": [
   {
    "label": "1 pera mediana",
    "g": 178
   }
  ]
 },
 {
  "id": "usda-167762",
  "name": "Fresas",
  "group": "fruta",
  "kcal": 32,
  "p": 0.7,
  "c": 7.7,
  "f": 0.3,
  "fib": 2.0
 },
 {
  "id": "usda-171711",
  "name": "Arándanos",
  "group": "fruta",
  "kcal": 57,
  "p": 0.7,
  "c": 14.5,
  "f": 0.3,
  "fib": 2.4
 },
 {
  "id": "usda-167755",
  "name": "Frambuesas",
  "group": "fruta",
  "kcal": 52,
  "p": 1.2,
  "c": 11.9,
  "f": 0.7,
  "fib": 6.5
 },
 {
  "id": "usda-174683",
  "name": "Uvas",
  "group": "fruta",
  "kcal": 69,
  "p": 0.7,
  "c": 18.1,
  "f": 0.2,
  "fib": 0.9
 },
 {
  "id": "usda-168153",
  "name": "Kiwi",
  "group": "fruta",
  "kcal": 61,
  "p": 1.1,
  "c": 14.7,
  "f": 0.5,
  "fib": 3.0,
  "portions": [
   {
    "label": "1 kiwi",
    "g": 69
   }
  ]
 },
 {
  "id": "usda-169928",
  "name": "Melocotón",
  "group": "fruta",
  "kcal": 39,
  "p": 0.9,
  "c": 9.5,
  "f": 0.2,
  "fib": 1.5,
  "portions": [
   {
    "label": "1 melocotón mediano",
    "g": 150
   }
  ]
 },
 {
  "id": "usda-169124",
  "name": "Piña",
  "group": "fruta",
  "kcal": 50,
  "p": 0.5,
  "c": 13.1,
  "f": 0.1,
  "fib": 1.4
 },
 {
  "id": "usda-169910",
  "name": "Mango",
  "group": "fruta",
  "kcal": 60,
  "p": 0.8,
  "c": 15.0,
  "f": 0.4,
  "fib": 1.6
 },
 {
  "id": "usda-167765",
  "name": "Sandía",
  "group": "fruta",
  "kcal": 30,
  "p": 0.6,
  "c": 7.5,
  "f": 0.1,
  "fib": 0.4
 },
 {
  "id": "usda-169092",
  "name": "Melón",
  "group": "fruta",
  "kcal": 34,
  "p": 0.8,
  "c": 8.2,
  "f": 0.2,
  "fib": 0.9
 },
 {
  "id": "usda-171719",
  "name": "Cerezas",
  "group": "fruta",
  "kcal": 63,
  "p": 1.1,
  "c": 16.0,
  "f": 0.2,
  "fib": 2.1
 },
 {
  "id": "usda-167746",
  "name": "Limón",
  "group": "fruta",
  "kcal": 29,
  "p": 1.1,
  "c": 9.3,
  "f": 0.3,
  "fib": 2.8,
  "portions": [
   {
    "label": "1 limón",
    "g": 58
   }
  ]
 },
 {
  "id": "usda-171705",
  "name": "Aguacate",
  "group": "fruta",
  "kcal": 160,
  "p": 2.0,
  "c": 8.5,
  "f": 14.7,
  "fib": 6.7
 },
 {
  "id": "usda-168191",
  "name": "Dátiles",
  "group": "fruta",
  "kcal": 277,
  "p": 1.8,
  "c": 75.0,
  "f": 0.1,
  "fib": 6.7
 },
 {
  "id": "usda-168164",
  "name": "Pasas",
  "group": "fruta",
  "kcal": 301,
  "p": 3.3,
  "c": 80.0,
  "f": 0.2,
  "fib": 3.3
 },
 {
  "id": "usda-169098",
  "name": "Zumo de naranja",
  "group": "bebida",
  "kcal": 45,
  "p": 0.7,
  "c": 10.4,
  "f": 0.2,
  "fib": 0.2,
  "portions": [
   {
    "label": "1 vaso (250 ml)",
    "g": 260
   }
  ]
 },
 {
  "id": "usda-170457",
  "name": "Tomate",
  "group": "verdura",
  "kcal": 18,
  "p": 0.9,
  "c": 3.9,
  "f": 0.2,
  "fib": 1.2,
  "portions": [
   {
    "label": "1 tomate mediano",
    "g": 123
   }
  ]
 },
 {
  "id": "usda-170501",
  "name": "Tomate triturado (lata)",
  "group": "verdura",
  "kcal": 32,
  "p": 1.6,
  "c": 7.3,
  "f": 0.3,
  "fib": 1.9
 },
 {
  "id": "usda-169249",
  "name": "Lechuga",
  "group": "verdura",
  "kcal": 15,
  "p": 1.4,
  "c": 2.9,
  "f": 0.1,
  "fib": 1.3
 },
 {
  "id": "usda-168462",
  "name": "Espinacas, crudas",
  "group": "verdura",
  "kcal": 23,
  "p": 2.9,
  "c": 3.6,
  "f": 0.4,
  "fib": 2.2
 },
 {
  "id": "usda-168463",
  "name": "Espinacas, cocidas",
  "group": "verdura",
  "kcal": 23,
  "p": 3.0,
  "c": 3.8,
  "f": 0.3,
  "fib": 2.4
 },
 {
  "id": "usda-170379",
  "name": "Brócoli, crudo",
  "group": "verdura",
  "kcal": 34,
  "p": 2.8,
  "c": 6.6,
  "f": 0.4,
  "fib": 2.6
 },
 {
  "id": "usda-169967",
  "name": "Brócoli, cocido",
  "group": "verdura",
  "kcal": 35,
  "p": 2.4,
  "c": 7.2,
  "f": 0.4,
  "fib": 3.3
 },
 {
  "id": "usda-169986",
  "name": "Coliflor",
  "group": "verdura",
  "kcal": 25,
  "p": 1.9,
  "c": 5.0,
  "f": 0.3,
  "fib": 2.0
 },
 {
  "id": "usda-170393",
  "name": "Zanahoria",
  "group": "verdura",
  "kcal": 41,
  "p": 0.9,
  "c": 9.6,
  "f": 0.2,
  "fib": 2.8,
  "portions": [
   {
    "label": "1 zanahoria mediana",
    "g": 61
   }
  ]
 },
 {
  "id": "usda-168409",
  "name": "Pepino",
  "group": "verdura",
  "kcal": 15,
  "p": 0.7,
  "c": 3.6,
  "f": 0.1,
  "fib": 0.5
 },
 {
  "id": "usda-169291",
  "name": "Calabacín",
  "group": "verdura",
  "kcal": 17,
  "p": 1.2,
  "c": 3.1,
  "f": 0.3,
  "fib": 1.0,
  "portions": [
   {
    "label": "1 calabacín mediano",
    "g": 196
   }
  ]
 },
 {
  "id": "usda-169228",
  "name": "Berenjena",
  "group": "verdura",
  "kcal": 25,
  "p": 1.0,
  "c": 5.9,
  "f": 0.2,
  "fib": 3.0
 },
 {
  "id": "usda-170108",
  "name": "Pimiento rojo",
  "group": "verdura",
  "kcal": 26,
  "p": 1.0,
  "c": 6.0,
  "f": 0.3,
  "fib": 2.1,
  "portions": [
   {
    "label": "1 pimiento mediano",
    "g": 119
   }
  ]
 },
 {
  "id": "usda-170427",
  "name": "Pimiento verde",
  "group": "verdura",
  "kcal": 20,
  "p": 0.9,
  "c": 4.6,
  "f": 0.2,
  "fib": 1.7,
  "portions": [
   {
    "label": "1 pimiento mediano",
    "g": 119
   }
  ]
 },
 {
  "id": "usda-170000",
  "name": "Cebolla",
  "group": "verdura",
  "kcal": 40,
  "p": 1.1,
  "c": 9.3,
  "f": 0.1,
  "fib": 1.7,
  "portions": [
   {
    "label": "1 cebolla mediana",
    "g": 110
   }
  ]
 },
 {
  "id": "usda-169230",
  "name": "Ajo",
  "group": "verdura",
  "kcal": 149,
  "p": 6.4,
  "c": 33.1,
  "f": 0.5,
  "fib": 2.1,
  "portions": [
   {
    "label": "1 cucharadita",
    "g": 2.8
   }
  ]
 },
 {
  "id": "usda-169251",
  "name": "Champiñones",
  "group": "verdura",
  "kcal": 22,
  "p": 3.1,
  "c": 3.3,
  "f": 0.3,
  "fib": 1.0,
  "portions": [
   {
    "label": "1 champiñón",
    "g": 18
   }
  ]
 },
 {
  "id": "usda-169961",
  "name": "Judías verdes",
  "group": "verdura",
  "kcal": 31,
  "p": 1.8,
  "c": 7.0,
  "f": 0.2,
  "fib": 2.7
 },
 {
  "id": "usda-168389",
  "name": "Espárragos",
  "group": "verdura",
  "kcal": 20,
  "p": 2.2,
  "c": 3.9,
  "f": 0.1,
  "fib": 2.1
 },
 {
  "id": "usda-169214",
  "name": "Maíz dulce (lata)",
  "group": "verdura",
  "kcal": 67,
  "p": 2.3,
  "c": 14.3,
  "f": 1.2,
  "fib": 2.0
 },
 {
  "id": "usda-169975",
  "name": "Col / repollo",
  "group": "verdura",
  "kcal": 25,
  "p": 1.3,
  "c": 5.8,
  "f": 0.1,
  "fib": 2.5
 },
 {
  "id": "usda-169145",
  "name": "Remolacha",
  "group": "verdura",
  "kcal": 43,
  "p": 1.6,
  "c": 9.6,
  "f": 0.2,
  "fib": 2.8
 },
 {
  "id": "usda-168448",
  "name": "Calabaza",
  "group": "verdura",
  "kcal": 26,
  "p": 1.0,
  "c": 6.5,
  "f": 0.1,
  "fib": 0.5
 },
 {
  "id": "usda-171413",
  "name": "Aceite de oliva",
  "group": "grasa",
  "kcal": 884,
  "p": 0.0,
  "c": 0.0,
  "f": 100.0,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 13.5
   },
   {
    "label": "1 cucharadita",
    "g": 4.5
   }
  ]
 },
 {
  "id": "usda-171025",
  "name": "Aceite de girasol",
  "group": "grasa",
  "kcal": 884,
  "p": 0.0,
  "c": 0.0,
  "f": 100.0,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 13.6
   },
   {
    "label": "1 cucharadita",
    "g": 4.5
   }
  ]
 },
 {
  "id": "usda-170567",
  "name": "Almendras",
  "group": "fruto_seco",
  "kcal": 579,
  "p": 21.1,
  "c": 21.6,
  "f": 49.9,
  "fib": 12.5,
  "portions": [
   {
    "label": "23 almendras",
    "g": 28.4
   }
  ]
 },
 {
  "id": "usda-170187",
  "name": "Nueces",
  "group": "fruto_seco",
  "kcal": 654,
  "p": 15.2,
  "c": 13.7,
  "f": 65.2,
  "fib": 6.7,
  "portions": [
   {
    "label": "14 mitades",
    "g": 28.4
   }
  ]
 },
 {
  "id": "usda-173806",
  "name": "Cacahuetes",
  "group": "fruto_seco",
  "kcal": 587,
  "p": 24.4,
  "c": 21.3,
  "f": 49.7,
  "fib": 8.4
 },
 {
  "id": "usda-172470",
  "name": "Crema de cacahuete",
  "group": "fruto_seco",
  "kcal": 598,
  "p": 22.2,
  "c": 22.3,
  "f": 51.4,
  "fib": 5.0,
  "portions": [
   {
    "label": "2 cucharadas",
    "g": 32
   }
  ]
 },
 {
  "id": "usda-170162",
  "name": "Anacardos",
  "group": "fruto_seco",
  "kcal": 553,
  "p": 18.2,
  "c": 30.2,
  "f": 43.9,
  "fib": 3.3
 },
 {
  "id": "usda-170184",
  "name": "Pistachos",
  "group": "fruto_seco",
  "kcal": 560,
  "p": 20.2,
  "c": 27.2,
  "f": 45.3,
  "fib": 10.6,
  "portions": [
   {
    "label": "49 pistachos",
    "g": 28.4
   }
  ]
 },
 {
  "id": "usda-170581",
  "name": "Avellanas",
  "group": "fruto_seco",
  "kcal": 628,
  "p": 14.9,
  "c": 16.7,
  "f": 60.8,
  "fib": 9.7
 },
 {
  "id": "usda-170554",
  "name": "Semillas de chía",
  "group": "fruto_seco",
  "kcal": 486,
  "p": 16.5,
  "c": 42.1,
  "f": 30.7,
  "fib": 34.4
 },
 {
  "id": "usda-169414",
  "name": "Semillas de lino",
  "group": "fruto_seco",
  "kcal": 534,
  "p": 18.3,
  "c": 28.9,
  "f": 42.2,
  "fib": 27.3,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 10.3
   }
  ]
 },
 {
  "id": "usda-170562",
  "name": "Pipas de girasol",
  "group": "fruto_seco",
  "kcal": 584,
  "p": 20.8,
  "c": 20.0,
  "f": 51.5,
  "fib": 8.6
 },
 {
  "id": "usda-169094",
  "name": "Aceitunas",
  "group": "grasa",
  "kcal": 116,
  "p": 0.8,
  "c": 6.0,
  "f": 10.9,
  "fib": 1.6,
  "portions": [
   {
    "label": "1 aceituna grande",
    "g": 4.4
   }
  ]
 },
 {
  "id": "usda-171009",
  "name": "Mayonesa",
  "group": "grasa",
  "kcal": 680,
  "p": 1.0,
  "c": 0.6,
  "f": 74.8,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 13.8
   }
  ]
 },
 {
  "id": "usda-168556",
  "name": "Kétchup",
  "group": "otros",
  "kcal": 101,
  "p": 1.0,
  "c": 27.4,
  "f": 0.1,
  "fib": 0.3,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 17
   }
  ]
 },
 {
  "id": "usda-172234",
  "name": "Mostaza",
  "group": "otros",
  "kcal": 60,
  "p": 3.7,
  "c": 5.8,
  "f": 3.3,
  "fib": 4.0,
  "portions": [
   {
    "label": "1 cucharadita",
    "g": 5
   }
  ]
 },
 {
  "id": "usda-169640",
  "name": "Miel",
  "group": "otros",
  "kcal": 304,
  "p": 0.3,
  "c": 82.4,
  "f": 0.0,
  "fib": 0.2,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 21
   }
  ]
 },
 {
  "id": "usda-169655",
  "name": "Azúcar",
  "group": "otros",
  "kcal": 387,
  "p": 0.0,
  "c": 100.0,
  "f": 0.0,
  "portions": [
   {
    "label": "1 cucharadita",
    "g": 4.2
   }
  ]
 },
 {
  "id": "usda-169641",
  "name": "Mermelada",
  "group": "otros",
  "kcal": 278,
  "p": 0.4,
  "c": 68.9,
  "f": 0.1,
  "fib": 1.1,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 20
   }
  ]
 },
 {
  "id": "usda-170273",
  "name": "Chocolate negro 70-85 %",
  "group": "otros",
  "kcal": 598,
  "p": 7.8,
  "c": 45.9,
  "f": 42.6,
  "fib": 10.9
 },
 {
  "id": "usda-167587",
  "name": "Chocolate con leche",
  "group": "otros",
  "kcal": 535,
  "p": 7.7,
  "c": 59.4,
  "f": 29.7,
  "fib": 3.4
 },
 {
  "id": "usda-169593",
  "name": "Cacao en polvo",
  "group": "otros",
  "kcal": 228,
  "p": 19.6,
  "c": 57.9,
  "f": 13.7,
  "fib": 37.0,
  "portions": [
   {
    "label": "1 cucharada",
    "g": 5.4
   }
  ]
 },
 {
  "id": "usda-170317",
  "name": "Pizza (masa normal)",
  "group": "plato",
  "kcal": 268,
  "p": 10.4,
  "c": 29.0,
  "f": 12.3,
  "fib": 2.2
 },
 {
  "id": "usda-170693",
  "name": "Hamburguesa (con pan)",
  "group": "plato",
  "kcal": 297,
  "p": 16.5,
  "c": 31.5,
  "f": 12.0,
  "fib": 1.7
 },
 {
  "id": "usda-174957",
  "name": "Galletas María / tipo digestive",
  "group": "otros",
  "kcal": 430,
  "p": 6.7,
  "c": 77.7,
  "f": 10.6,
  "fib": 3.4,
  "portions": [
   {
    "label": "1 galleta grande",
    "g": 14
   }
  ]
 },
 {
  "id": "usda-174987",
  "name": "Croissant",
  "group": "otros",
  "kcal": 406,
  "p": 8.2,
  "c": 45.8,
  "f": 21.0,
  "fib": 2.6,
  "portions": [
   {
    "label": "1 croissant mediano",
    "g": 57
   }
  ]
 },
 {
  "id": "usda-174990",
  "name": "Donut",
  "group": "otros",
  "kcal": 434,
  "p": 5.3,
  "c": 47.1,
  "f": 24.9,
  "fib": 1.7,
  "portions": [
   {
    "label": "1 donut mediano",
    "g": 54
   }
  ]
 },
 {
  "id": "usda-167575",
  "name": "Helado de vainilla",
  "group": "otros",
  "kcal": 207,
  "p": 3.5,
  "c": 23.6,
  "f": 11.0,
  "fib": 0.7
 },
 {
  "id": "usda-167959",
  "name": "Palomitas",
  "group": "otros",
  "kcal": 387,
  "p": 12.9,
  "c": 77.8,
  "f": 4.5,
  "fib": 14.5
 },
 {
  "id": "usda-168746",
  "name": "Cerveza",
  "group": "bebida",
  "kcal": 43,
  "p": 0.5,
  "c": 3.5,
  "f": 0.0,
  "portions": [
   {
    "label": "1 lata (33 cl)",
    "g": 330.9
   }
  ]
 },
 {
  "id": "usda-173190",
  "name": "Vino tinto",
  "group": "bebida",
  "kcal": 85,
  "p": 0.1,
  "c": 2.6,
  "f": 0.0,
  "portions": [
   {
    "label": "1 copa (150 ml)",
    "g": 147
   }
  ]
 },
 {
  "id": "usda-174852",
  "name": "Refresco de cola",
  "group": "bebida",
  "kcal": 42,
  "p": 0.0,
  "c": 10.4,
  "f": 0.2,
  "portions": [
   {
    "label": "1 lata (33 cl)",
    "g": 343.9
   }
  ]
 },
 {
  "id": "usda-171890",
  "name": "Café solo",
  "group": "bebida",
  "kcal": 1,
  "p": 0.1,
  "c": 0.0,
  "f": 0.0,
  "portions": [
   {
    "label": "1 taza",
    "g": 178
   }
  ]
 }
]
