export default {
  routes: [
    {
      method: "POST",
      path: "/votes",
      handler: "vote.create",
      config: {
        auth: false,
      },
    },
    {
      method: "DELETE",
      path: "/votes",
      handler: "vote.delete",
      config: {
        auth: false,
      },
    },
  ],
};
