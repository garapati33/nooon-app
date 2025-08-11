import { RoomAmenities } from "@prisma/client";

export const hotelAmenities: { [key in RoomAmenities]: string } = {
  ComplimentaryWifi: "Complimentary Wifi",
  FlatScreenTvWithCableOrSatelliteChannels:
    "Flat Screen TV with Cable or Satellite Channels",
  MiniRefigiratorOrMinibar: "Mini Refrigerator or Minibar",
  InRoomSafe: "In-Room Safe",
  AirConditioning: "Air Conditioning",
  LuxuryBeddingAndLinens: "Luxury Bedding and Linens",
  PlushBathrobesAndSlippers: "Plush Bathrobes and Slippers",
  CoffeeAndTeaMakingFacilities: "Coffee and Tea Making Facilities",
  IronAndIroningBoard: "Iron and Ironing Board",
  Hairdryer: "Hairdryer",
  WorkDeskAndChair: "Work Desk and Chair",
  Telephone: "Telephone",
  TwentyFourHourRoomService: "24-Hour Room Service",
  DailyHouseKeeping: "Daily Housekeeping",
  EnsuiteBathroomWithBathtub: "Ensuite Bathroom with Bathtub",
  WalkInShower: "Walk-In Shower",
  ToiletriesAndBathroomAmenities: "Toiletries and Bathroom Amenities",
  InRoomDiningOptions: "In-Room Dining Options",
  LaundryAndDryCleaningServices: "Laundry and Dry Cleaning Services",
  ElectronicKeycardAccess: "Electronic Keycard Access",
  SeatingAreaWithComfortableArmchairOrSofa:
    "Seating Area with Comfortable Armchair or Sofa",
  LaptopSizedSafeForSecuringValuables:
    "Laptop-Sized Safe for Securing Valuables",
  BlackoutCurtainsOrBlinds: "Blackout Curtains or Blinds",
  Soundproofing: "Soundproofing",
  FitnessCenterOrGymAccess: "Fitness Center or Gym Access",
  SpaFacilitiesOrWellnessCenter: "Spa Facilities or Wellness Center",
  SwimmingPool: "Swimming Pool",
  ConciergeServices: "Concierge Services",
  ValetParkingOrOnsiteParking: "Valet Parking or On-Site Parking",
  BusinessCenterWithPrintingAndFaxingFacilities:
    "Business Center with Printing and Faxing Facilities",
  MultipleOnSiteDiningOptions: "Multiple On-Site Dining Options",
};
