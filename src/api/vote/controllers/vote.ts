/**
 * vote controller
 */

import { factories } from "@strapi/strapi";
import { Context } from "koa";

export default factories.createCoreController(
  "api::vote.vote",
  ({ strapi }) => ({
    // Добавить голос
    async create(ctx: Context) {
      try {
        const { tasteName } = ctx.request.body as { tasteName?: string };
        if (!tasteName) return ctx.badRequest("tasteName is required");

        // ищем вкус по имени
        const taste = await strapi.db.query("api::taste.taste").findOne({
          where: { name: tasteName },
        });

        if (!taste) return ctx.badRequest(`Taste "${tasteName}" not found`);

        // создаём новый голос

        const added = await strapi.documents("api::vote.vote").create({
          data: {
            date: new Date(),
            taste: taste.id,
          },
        });

        // пересчитываем количество голосов
        const VotesNumber = await strapi.db.query("api::vote.vote").count({
          where: { taste: taste.id },
        });

        // обновляем счетчик
        const updated = await strapi.documents("api::taste.taste").update({
          documentId: taste.documentId,
          data: { VotesNumber: VotesNumber },
        });

        return {
          message: "Vote added",
          VotesNumber: VotesNumber,
        };
      } catch (err) {
        ctx.throw(500, err as Error);
      }
    },

    // Удалить голос
    async delete(ctx: Context) {
      try {
        if (ctx.query?.tasteName === undefined) {
          return ctx.badRequest("tasteName is required");
        }

        const { tasteName } = ctx.query as { tasteName?: string };

        const taste = await strapi.db.query("api::taste.taste").findOne({
          where: { name: tasteName },
        });

        if (!taste) return ctx.badRequest(`Taste "${tasteName}" not found`);

        const vote = await strapi.documents("api::vote.vote").findFirst({
          status: "published",
          taste: taste.documentId,
        });

        if (!vote)
          return ctx.badRequest(`No votes to delete for taste "${tasteName}"`);

        await strapi.db.query("api::vote.vote").delete({
          where: { id: vote.id },
        });

        const VotesNumber = await strapi.db.query("api::vote.vote").count({
          where: { taste: taste.id },
        });

        return {
          message: "Vote removed",
          VotesNumber: VotesNumber,
        };
      } catch (err) {
        ctx.throw(500, err as Error);
      }
    },
  })
);
