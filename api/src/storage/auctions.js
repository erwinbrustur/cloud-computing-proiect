const { db } = require("../firestore");

const PAGE_SIZE = 12;

const auctions = db.collection("auctions");

// The fields a list shows; the description and the seller are not needed there (API-9).
function toListItem(snapshot) {
  const auction = snapshot.data();
  return {
    id: snapshot.id,
    title: auction.title,
    imageUrl: auction.imageUrl ?? null,
    categoryId: auction.categoryId,
    categoryName: auction.categoryName,
    currentPrice: auction.currentPrice,
    bidCount: auction.bidCount,
    endsAt: auction.endsAt.toDate().toISOString(),
  };
}

// One page of auctions that have not ended, or null when no auction has the ID `cursor`.
async function listActiveAuctions({ categoryId, cursor }) {
  let query = auctions.where("endsAt", ">", new Date()).orderBy("endsAt");
  if (categoryId) query = query.where("categoryId", "==", categoryId);
  if (cursor) {
    const last = await auctions.doc(cursor).get();
    if (!last.exists) return null;
    // The snapshot, not only endsAt: two auctions can end at the same moment.
    query = query.startAfter(last);
  }
  // One more than a page: it shows whether there is a next page.
  const { docs } = await query.limit(PAGE_SIZE + 1).get();
  const page = docs.slice(0, PAGE_SIZE);
  const nextCursor = docs.length > PAGE_SIZE ? page.at(-1).id : null;
  return { auctions: page.map(toListItem), nextCursor };
}

module.exports = { listActiveAuctions };
