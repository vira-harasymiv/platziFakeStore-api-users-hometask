import { test, expect } from "@playwright/test";
import { TAG } from "../tags";

function getRandomNumber() {
  return Math.floor(Math.random() * 100000);
}

test(
  "check the email availability if the email exists in the system",
  { tag: [TAG.regression, TAG.smoke, TAG.users] },
  async ({ request }) => {
    //!ARRANGE
    let createdUser;
    const uniqueEmail = await test.step("1. Create unique email", async () => {
      return `test${getRandomNumber()}@gmail.com`;
    });
    const responseCreate = await test.step("2. Create a new user", async () => {
      const response = await request.post("/api/v1/users/", {
        data: {
          name: "Test User",
          email: uniqueEmail,
          password: "1234",
          avatar: "https://picsum.photos/800",
        },
        failOnStatusCode: true,
      });
      return response;
    });
    const jsonCreate = await responseCreate.json();
    createdUser = {
      userId: jsonCreate.id,
      userEmail: jsonCreate.email,
    };

    //!ACT
    const responsePostedEmail =
      await test.step("3. Post the already registered email", async () => {
        const response = request.post("/api/v1/users/is-available", {
          data: {
            email: createdUser.userEmail,
          },
          failOnStatusCode: true,
        });
        return response;
      });

    //!ASSERT

    await test.step("4. Verify that the response is FALSE for the already registered email", async () => {
      const json = await responsePostedEmail.json();
      expect(json.isAvailable).toBe(false);
    });

    await test.step("5. Verify the headers", async () => {
      const headers = responsePostedEmail.headers();
      expect.soft(headers["access-control-allow-origin"]).toBe("*");
      expect.soft(headers["content-type"]).toContain("application/json");
      expect.soft(Number(headers["content-length"])).toBeGreaterThan(0);
    });

    await test.step("6. Verify the Status Code", async () => {
      expect.soft(responsePostedEmail).toBeOK();
      expect.soft(responsePostedEmail.status()).toBe(201);
      expect.soft(responsePostedEmail.statusText()).toBe("Created");
    });
  },
);

test(
  "check the email availability if the email does NOT exist in the system",
  { tag: [TAG.regression, TAG.smoke, TAG.users] },
  async ({ request }) => {
    //!ARRANGE
    const uniqueEmail = await test.step("1. Create unique email", async () => {
      return `test${getRandomNumber()}@gmail.com`;
    });

    //!ACT
    const responsePostedEmail =
      await test.step("2. Post the email that does NOT exist in the system", async () => {
        const response = request.post("/api/v1/users/is-available", {
          data: {
            email: uniqueEmail,
          },
          failOnStatusCode: true,
        });
        return response;
      });

    //!ASSERT

    await test.step("4. Verify that the response is TRUE for a non-registered email", async () => {
      const json = await responsePostedEmail.json();
      expect.soft(json.isAvailable).toBe(true);
      const responseGetAllUsers = await request.get("/api/v1/users", {
        failOnStatusCode: true,
      });
      const jsonGetAllUsers = await responseGetAllUsers.json();

      const emailExists = jsonGetAllUsers.some(
        (user: { email: string }) =>
          user.email.toLowerCase() === uniqueEmail.toLowerCase(),
      );
      expect.soft(emailExists).toBe(false);
    });

    await test.step("5. Verify the headers", async () => {
      const headers = responsePostedEmail.headers();
      expect.soft(headers["access-control-allow-origin"]).toBe("*");
      expect.soft(headers["content-type"]).toContain("application/json");
      expect.soft(Number(headers["content-length"])).toBeGreaterThan(0);
    });

    await test.step("6. Verify the Status Code", async () => {
      expect.soft(responsePostedEmail).toBeOK();
      expect.soft(responsePostedEmail.status()).toBe(201);
      expect.soft(responsePostedEmail.statusText()).toBe("Created");
    });
  },
);
