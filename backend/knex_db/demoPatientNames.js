// Stable names keyed by the number in patient0001@telemedicine.example.test.
const originalFirstNames = [
  "Aarav", "Aditi", "Anaya", "Arjun", "Diya", "Ishaan", "Kavya", "Mira",
  "Neel", "Riya", "Sana", "Vivaan", "Zoya", "Kabir", "Meera", "Dev",
];
const originalFemaleNames = new Set(["Aditi", "Anaya", "Diya", "Kavya", "Mira", "Riya", "Sana", "Zoya", "Meera"]);
const firstNames = {
  female: ["Aditi", "Anaya", "Diya", "Kavya", "Mira", "Riya", "Sana", "Zoya", "Meera", "Anjali",
    "Ishita", "Nisha", "Pooja", "Sneha", "Neha", "Priya", "Tara", "Avni", "Ira", "Leena"],
  male: ["Aarav", "Arjun", "Ishaan", "Neel", "Vivaan", "Kabir", "Dev", "Aditya", "Rohan", "Vihaan",
    "Rahul", "Karan", "Vikram", "Nikhil", "Sameer", "Dhruv", "Manav", "Rajat", "Yash", "Omkar"],
};
const lastNames = ["Shah", "Patel", "Rao", "Mehta", "Nair", "Kapoor", "Joshi", "Iyer", "Khan", "Das",
  "Singh", "Verma", "Reddy", "Malik", "Bose", "Sethi", "Desai", "Kulkarni", "Pillai", "Menon",
  "Chatterjee", "Bhat", "Ghosh", "Saxena", "Bansal", "Chopra", "Chauhan", "Dutta", "Gandhi", "Gupta",
  "Jain", "Kamble", "Khanna", "Krishnan", "Malhotra", "Mishra", "Mukherjee", "Naik", "Pandey", "Parikh",
  "Pawar", "Prasad", "Rane", "Roy", "Sood", "Shetty", "Sharma", "Sinha", "Thakur", "Trivedi", "Vyas"];

const names = [null];
const counts = { female: 0, male: 0 };
for (let index = 1; index <= 1000; index += 1) {
  const group = originalFemaleNames.has(originalFirstNames[(index - 1) % originalFirstNames.length]) ? "female" : "male";
  const position = counts[group]++;
  const firstIndex = position % firstNames[group].length;
  const lastIndex = (Math.floor(position / firstNames[group].length) + firstIndex * 7) % lastNames.length;
  names.push({ first_name: firstNames[group][firstIndex], last_name: lastNames[lastIndex] });
}
const demoPatientName = (index) => {
  if (!Number.isInteger(index) || !names[index]) throw new RangeError("Invalid demo patient number");
  return names[index];
};
module.exports = { demoPatientName };
