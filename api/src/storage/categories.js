const { db } = require("../firestore");

// All categories, in Romanian alphabetical order.
async function listCategories() {
  const { docs } = await db.collection("categories").get();
  return docs
    .map((snapshot) => ({ id: snapshot.id, name: snapshot.get("name") }))
    // Not orderBy("name"): Firestore compares bytes and would put "Îmbrăcăminte" after "Mobilă".
    .sort((a, b) => a.name.localeCompare(b.name, "ro"));
}

module.exports = { listCategories };
