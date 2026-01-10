// Updated converter.js - FIXED to use exact values as keys
const fs = require('fs');

const netsuData = JSON.parse(fs.readFileSync('netsu.json', 'utf8'));

function standardizeValue(value) {
  if (!value || value === 'N/A' || value === 'Unknown') return value;
  
  // For weapons and affiliations, keep original capitalization
  return value.trim();
}

const processedData = netsuData.map(character => {
  const img = character.icon.split('/').pop();
  
  const weapons = character.weapon.split(',')
    .map(w => w.trim())
    .filter(w => w !== '');
  
  const affiliations = character.affiliation.split(',')
    .map(a => a.trim())
    .filter(a => a !== '');
  
  const gender = character.gender === 'Male' ? 'm' : 'f';
  
  return {
    name: character.name,
    img: img,
    opts: {
      region: [standardizeValue(character.region)],
      weapon: weapons.map(w => standardizeValue(w)),
      affiliation: affiliations.map(a => standardizeValue(a)),
      age: [character.age],
      gender: [gender]
    }
  };
});

// Create filter options with keys that match character data exactly
const allRegions = [...new Set(processedData.map(c => c.opts.region[0]))].sort();
const allWeapons = [...new Set(processedData.flatMap(c => c.opts.weapon))].sort();
const allAffiliations = [...new Set(processedData.flatMap(c => c.opts.affiliation))].sort();

// Remove affiliations that are also in regions
const filteredAffiliations = allAffiliations.filter(affiliation => 
  !allRegions.includes(affiliation) && affiliation !== 'N/A' && affiliation !== 'Unknown'
);

// Helper to create safe key (for JavaScript object keys) - REMOVED UNDERSCORE REPLACEMENT
function createSafeKey(str) {
  // Just return the string as-is for exact matching
  return str;
}

const dataSetVersion = "2026-01-09";
const dataSet = {};

dataSet[dataSetVersion] = {};

dataSet[dataSetVersion].options = [
  {
    name: "Filter by Region",
    key: "region",
    tooltip: "Check this to restrict to certain regions.",
    checked: false,
    sub: allRegions.map(region => ({
      name: region,
      key: createSafeKey(region),  // This will now match exactly what's in characterData
      tooltip: `Characters from ${region}`
    }))
  },
  {
    name: "Filter by Weapon",
    key: "weapon",
    tooltip: "Check this to restrict to characters with certain weapons.",
    checked: false,
    sub: allWeapons.map(weapon => ({
      name: weapon,
      key: createSafeKey(weapon),  // This will now match exactly what's in characterData
      tooltip: `Characters who use ${weapon}`
    }))
  },
  {
    name: "Filter by Affiliation",
    key: "affiliation",
    tooltip: "Check this to restrict to certain affiliations.",
    checked: false,
    sub: filteredAffiliations.map(affiliation => ({
      name: affiliation,
      key: createSafeKey(affiliation),  // This will now match exactly what's in characterData
      tooltip: `Characters affiliated with ${affiliation}`
    }))
  },
  {
    name: "Filter by Gender",
    key: "gender",
    tooltip: "Check this to restrict to men or women.",
    checked: false,
    sub: [
      { name: "Male", key: "m" },
      { name: "Female", key: "f" }
    ]
  }
];

dataSet[dataSetVersion].characterData = processedData;

// CREATE THE OUTPUT FILE
const outputContent = `dataSetVersion = "${dataSetVersion}"; // Change this when creating a new data set version. YYYY-MM-DD format.
dataSet[dataSetVersion] = {};

dataSet[dataSetVersion].options = ${JSON.stringify(dataSet[dataSetVersion].options, null, 2)};

dataSet[dataSetVersion].characterData = ${JSON.stringify(dataSet[dataSetVersion].characterData, null, 2)};`;

// Write to file
fs.writeFileSync('2026-01-09.js', outputContent);

console.log("Conversion complete! File saved as 2026-01-09.js");
console.log(`Processed ${processedData.length} characters.`);
console.log(`Regions: ${allRegions.length}`);
console.log(`Weapons: ${allWeapons.length}`);
console.log(`Affiliations: ${filteredAffiliations.length} (after removing regions)`);
console.log("\nImportant: Keys now match exactly with character data values!");