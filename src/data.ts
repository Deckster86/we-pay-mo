import { VehicleType } from "./types";

export interface ProvinceCities {
  [province: string]: string[];
}

export const SOUTH_AFRICAN_DATA = {
  provinces: [
    "Gauteng",
    "Western Cape",
    "KwaZulu-Natal",
    "Eastern Cape",
    "Free State",
    "Limpopo",
    "Mpumalanga",
    "North West",
    "Northern Cape"
  ],
  citiesByProvince: {
    "Gauteng": ["Johannesburg", "Pretoria", "Midrand", "Sandton", "Soweto", "Centurion", "Kempton Park", "Randburg", "Roodepoort"],
    "Western Cape": ["Cape Town", "Stellenbosch", "George", "Knysna", "Somerset West", "Paarl", "Mossel Bay", "Bellville", "Milnerton"],
    "KwaZulu-Natal": ["Durban", "Pietermaritzburg", "Umhlanga", "Kloof", "Ballito", "Richards Bay", "Margate", "Newcastle"],
    "Eastern Cape": ["Gqeberha (Port Elizabeth)", "East London", "Karlega (Uitenhage)", "Makhanda (Grahamstown)", "Mthatha", "Jeffreys Bay"],
    "Free State": ["Bloemfontein", "Welkom", "Sasolburg", "Bethlehem", "Kroonstad", "Ficksburg"],
    "Limpopo": ["Polokwane", "Tzaneen", "Makhado (Louis Trichardt)", "Phalaborwa", "Bela-Bela", "Thohoyandou"],
    "Mpumalanga": ["Mbombela (Nelspruit)", "eMalahleni (Witbank)", "Secunda", "Middelburg", "Ermelo", "White River"],
    "North West": ["Rustenburg", "Potchefstroom", "Klerksdorp", "Mahikeng", "Brits", "Hartbeespoort"],
    "Northern Cape": ["Kimberley", "Upington", "Springbok", "Kuruman", "De Aar", "Colesberg"]
  } as ProvinceCities,
  
  vehicleTypes: [
    "Car",
    "SUV",
    "Bakkie / LDV",
    "Hatchback",
    "Sedan",
    "Motorcycle",
    "Other"
  ] as VehicleType[],

  makesByType: {
    "Car": ["Toyota", "Volkswagen", "BMW", "Mercedes-Benz", "Audi", "Hyundai", "Suzuki", "Renault", "Kia", "Honda"],
    "SUV": ["Toyota", "Ford", "Volkswagen", "Hyundai", "BMW", "Kia", "Havall", "Chery", "Mazda", "Land Rover"],
    "Bakkie / LDV": ["Toyota", "Ford", "Isuzu", "Nissan", "Volkswagen", "Mahindra", "GWM", "Mitsubishi", "Hyundai"],
    "Hatchback": ["Volkswagen", "Suzuki", "Hyundai", "Toyota", "Renault", "Ford", "Kia", "BMW", "Audi"],
    "Sedan": ["Toyota", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Honda", "Hyundai", "Mazda"],
    "Motorcycle": ["BMW", "Honda", "Yamaha", "Kawasaki", "Suzuki", "Harley-Davidson", "KTM", "Vespa", "Ducati"],
    "Other": ["Toyota", "Volkswagen", "Mercedes-Benz", "Hino", "IVECO", "Scania", "Other"]
  } as Record<string, string[]>,

  popularModels: {
    "Toyota": ["Hilux Double Cab", "Fortuner", "Hilux Single Cab", "Corolla Cross", "Starlet", "Urban Cruiser", "Rav4", "Corolla Quest", "Yaris", "Land Cruiser"],
    "Volkswagen": ["Polo Vivo", "Polo Trendline", "Polo Comfortline", "Golf GTI", "T-Cross", "Tiguan", "Amarok V6", "Polo Sedan", "Caddy"],
    "Ford": ["Ranger Double Cab", "Everest", "Ranger EcoBlue", "Ranger Raptor", "EcoSport", "Figo", "Fiesta", "Focus", "Mustang"],
    "BMW": ["320i", "330i", "1 Series", "120i", "X3", "X5", "5 Series", "M3", "M4", "X1"],
    "Mercedes-Benz": ["C200", "C180", "A-Class", "GLA 200", "GLC 300", "E-Class", "C63 AMG", "S-Class"],
    "Isuzu": ["D-Max Double Cab", "D-Max King Cab", "D-Max Single Cab", "KB250", "KB300", "mu-X"],
    "Nissan": ["NP200", "Navara", "Almera", "Magnite", "Qashqai", "X-Trail", "Patrol"],
    "Suzuki": ["Swift", "Jimny", "S-Presso", "Ertiga", "Baleno", "Vitara Brezza", "Celerio"],
    "Hyundai": ["i20", "Grand i10", "Venue", "Tucson", "Creta", "Atos", "Kona", "H-1 Van"],
    "Kia": ["Picanto", "Rio", "Sonet", "Seltos", "Sportage", "Sorento", "K2700"],
    "Audi": ["A3 Sportback", "A4 Sedan", "Q3", "Q5", "A1", "S3", "Q2", "A5 Coupé"],
    "Havall": ["Jolion", "H6", "H6 GT"],
    "Chery": ["Tiggo 4 Pro", "Tiggo 7 Pro", "Tiggo 8 Pro"],
    "Renault": ["Kwid", "Kiger", "Triber", "Clio", "Duster", "Sandero"],
    "BMW Motorrad": ["R1250 GS", "F850 GS", "G310 GS", "S1000 RR"],
    "Honda": ["Civic", "Fit", "Ballade", "WR-V", "HR-V", "CR-V"],
    "Mazda": ["Mazda2", "Mazda3", "CX-3", "CX-30", "CX-5"],
    "Mahindra": ["Pik-Up", "XUV300", "XUV700", "Scorpio-N"]
  } as Record<string, string[]>,

  colours: ["White", "Silver", "Grey", "Black", "Red", "Blue", "Gold", "Beige", "Green", "Orange", "Bronze", "Yellow", "Charcoal"],

  defaultPhotosByType: {
    "Car": [
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800"
    ],
    "SUV": [
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800"
    ],
    "Bakkie / LDV": [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1532581291347-9c39cf10a73c?auto=format&fit=crop&q=80&w=800"
    ],
    "Hatchback": [
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=800"
    ],
    "Sedan": [
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&q=80&w=800"
    ],
    "Motorcycle": [
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80&w=800"
    ],
    "Other": [
      "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1516576880853-1643d50f7642?auto=format&fit=crop&q=80&w=800"
    ]
  } as Record<string, string[]>
};
