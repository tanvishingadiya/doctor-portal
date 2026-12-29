/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.seed = async function (knex) {
  const categories = [
    { name: "General", slug: "general", sort_order: 1, is_active: true },
    { name: "Discussions", slug: "discussions", sort_order: 2, is_active: true },
    { name: "Wellness", slug: "wellness", sort_order: 3, is_active: true },
  ];

  await knex("community_categories")
    .insert(categories)
    .onConflict("slug")
    .ignore();

  const existingUser = await knex("users").select("id").first();
  if (!existingUser) {
    return;
  }

  const generalCat = await knex("community_categories")
    .where({ slug: "general" })
    .first();

  const existingGroup = await knex("community_groups").select("id").first();
  let groupId = existingGroup?.id;

  if (!groupId) {
    const [insertedGroup] = await knex("community_groups")
      .insert({
        title: "Lung Health",
        subtitle: "Support and daily breathing routines",
        about: "Community group for sharing experiences and supportive tips.",
        bullets: JSON.stringify([
          "Share weekly progress and check-ins",
          "Respect privacy and keep discussions supportive",
        ]),
      })
      .returning("id");
    groupId = insertedGroup?.id;
  }

  const existingPost = await knex("community_posts").select("id").first();
  if (!existingPost) {
    await knex("community_posts").insert({
      author_id: existingUser.id,
      category_id: generalCat?.id || null,
      group_id: groupId || null,
      title: "Welcome to the Community Feed",
      body: "Feel free to share updates, ask questions, and join discussions.",
    });
  }
};