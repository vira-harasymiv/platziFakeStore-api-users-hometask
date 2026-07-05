import { test, expect } from "@playwright/test";
import { TAG } from "../tags";
import { Users } from "../../app/json-schemas/Users";

test(
  "get all users - response should contain a list of users with a defined role",
  { tag: [TAG.users, TAG.smoke, TAG.regression] },
  async ({ request }) => {
    //! ARRANGE
    //!ACT
    const response = await test.step("1. Get all users", async () => {
      return await request.get("/api/v1/users", { failOnStatusCode: true });
    });

    //!ASSERT
    await test.step("2. Verify that status code is 200", async () => {
      expect(response.status()).toBe(200);
    });

    const json = await response.json();

    await test.step("3. Verify that json corresponds to schema", async () => {
      const result = Users.safeParse(json);
      expect(result.success, { message: result.error?.message }).toBeTruthy;
    });

    await test.step("4. Verify that each user has an admin or user role", async () => {
      expect(json.length).toBeGreaterThan(0);
      for (const user of json) {
        expect.soft(["customer", "admin"]).toContain(user.role);
      }
    });

    await test.step("5. Verify headers", async () => {
      const headers = response.headers();
      expect.soft(headers["content-type"]).toContain("application/json");
      expect.soft(headers["access-control-allow-origin"]).toBe("*");
      expect.soft(headers).toHaveProperty("date");
      expect.soft(Number(headers["content-length"])).toBeGreaterThan(200);
      expect.soft(headers["content-security-policy"]).toContain("base-uri");
    });
  },
);
