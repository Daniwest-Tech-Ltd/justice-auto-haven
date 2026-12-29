export const marketSnapshot = {
  searchesThisMonth: 3915,
  carsOnSale: 10441,
  usualBuyerBudget: 1000000,
  usualAskingPrice: 2100000,
  weeklySearches: 661,
  weekLabel: "21–27 December 2026",
};

export const weeklySearches = [
  ["Mazda Demio", "2014–2018", 25, "Up 1"], ["Peugeot 2008", "2016–2020", 16, "New this week"], ["Suzuki Swift", "2017–2022", 15, "Up 7"], ["Honda Fit", "2014–2019", 15, "Up 1"], ["Nissan Note", "2015–2019", 14, "Up 7"], ["Mazda CX-5", "2015–2020", 14, "Down 2"], ["Toyota RAV4", "2013–2018", 13, "New this week"], ["Volkswagen Golf", "2015–2020", 11, "New this week"], ["Toyota Fielder", "2015–2019", 11, "Down 8"], ["Toyota Voxy", "2015–2019", 9, "Up 5"], ["Toyota Noah", "2014–2018", 8, "New this week"], ["Toyota Crown", "2012–2017", 7, "New this week"], ["Mazda Axela", "2014–2019", 7, "New this week"], ["Toyota Aqua", "2015–2019", 7, "New this week"], ["Toyota Axio", "2015–2019", 7, "Down 2"],
] as const;

export const weeklyArchive = [
  ["21 Dec 2026", "Demio", "Peugeot 2008", "Swift"], ["14 Dec 2026", "Fielder", "Demio", "Premio"], ["7 Dec 2026", "Demio", "CX-5", "Hilux"], ["30 Nov 2026", "Fielder", "Fit", "Noah"], ["23 Nov 2026", "Axela", "Fit", "Impreza"], ["16 Nov 2026", "Fielder", "Impreza", "Mark X"], ["9 Nov 2026", "Axio", "Fit", "Premio"], ["2 Nov 2026", "Demio", "Probox", "Premio"], ["26 Oct 2026", "Forester", "Demio", "Mark X"], ["19 Oct 2026", "Mark X", "Axela", "Demio"], ["12 Oct 2026", "Allion", "Vitz", "CX-5"], ["5 Oct 2026", "Probox", "Vitz", "CX-5"],
] as const;

export const budgetMix = [["Under KES 1M", 71, 19], ["KES 1M–2M", 21, 29], ["KES 2M–5M", 8, 37], ["Over KES 5M", 1, 15]] as const;
export const popularPrices = [["Nissan Note", 800000, 685000, 1200000], ["Toyota Mark X", 990000, 765000, 1400000], ["Honda Fit", 1100000, 720000, 1600000], ["Mazda Demio", 1100000, 755000, 1500000], ["Toyota Premio", 1100000, 795000, 1400000], ["Suzuki Swift", 1200000, 899000, 1600000], ["Toyota Fielder", 1300000, 1100000, 1700000], ["Toyota Axio", 1400000, 1100000, 1800000], ["Volkswagen Golf", 1600000, 1100000, 2300000], ["Mazda Axela", 1700000, 1600000, 2100000], ["Mazda CX-5", 3000000, 2400000, 3300000], ["Toyota Hilux", 3700000, 2600000, 5800000]] as const;
export const hardToFind = [["Mazda Verisa", 12, 2], ["Peugeot 2008", 19, 1.4], ["Suzuki Jimny", 19, 1.1]] as const;
export const bodyMix = [["Other", 40, 6], ["Hatchback (Dudu)", 33, 15], ["Saloon", 20, 14], ["SUV", 7, 43]] as const;
export const depreciation = [[2021, 5800000, 333], [2018, 2900000, 671], [2015, 1700000, 614], [2012, 1400000, 512], [2009, 1100000, 269], [2006, 900000, 214]] as const;
export const busiestYears = [[2019, 2277, 3100000], [2020, 719, 4000000], [2018, 671, 2900000], [2016, 656, 2300000], [2015, 614, 1700000]] as const;
export const regions = [["Nairobi", 5517, 2100000], ["Mombasa", 470, 2700000], ["Nyahururu", 63, 1300000], ["Eldoret", 35, 880000], ["Thika", 32, 900000], ["Nakuru", 30, 1500000], ["Nanyuki", 19, 950000]] as const;
export const importedPremium = [["Toyota Land Cruiser Prado", 1], ["Mazda CX-5", 8], ["Toyota Harrier", 13], ["Subaru Forester", 24], ["Mercedes-Benz C-Class", 9], ["Mazda CX-8", 2]] as const;

export const marketMakeOptions = ["Toyota", "Mazda", "Nissan", "Honda", "Suzuki", "Volkswagen", "Subaru", "Mercedes-Benz", "Peugeot", "BMW", "Mitsubishi", "Isuzu", "Ford", "Audi", "Land Rover", "Lexus", "Kia", "Hyundai", "Volvo", "Chevrolet", "Porsche", "Jeep", "Daihatsu", "Proton", "Datsun", "Infiniti", "Tesla", "BYD", "Hino", "Scania", "MAN", "Iveco", "TATA", "Ashok Leyland", "Other / Commercial"] as const;
export const marketBodyTypes = ["Hatchback (Dudu)", "Saloon / Sedan", "Station Wagon / Estate", "SUV", "Minivan / MPV", "Pickup / Double Cab", "Van / Microvan", "Coupe / Sports", "Convertible / Cabriolet", "Commercial Truck / Lorry", "Bus / Minibus", "Crossover", "4x4 / Off-Road", "Luxury / Executive", "Electric / Hybrid"] as const;
