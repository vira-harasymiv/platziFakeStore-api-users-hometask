import { test, expect } from "@playwright/test";
import { TAG } from "../tags";

function getRandomNumber() {
  return Math.floor(Math.random() * 100000);
}

test(
  "update user - it should be successful",
  { tag: [TAG.users, TAG.regression, TAG.smoke] },
  async ({ request }) => {
    //!ARRANGE
    let createdUser;
    let updatedUser;
    const uniqueEmail =
      await test.step("1. Prepare a unique email to create a user", async () => {
        return `test${getRandomNumber()}@gmail.com`;
      });
    const updatedUniqueEmail =
      await test.step("2. Prepare a unique email to update a user", async () => {
        return `updatedEmail${getRandomNumber()}@gmail.com`;
      });
    const responseCreate = await test.step("3. Create a new user", async () => {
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
      userPassword: jsonCreate.password,
      userName: jsonCreate.name,
      userAvatar: jsonCreate.avatar,
      userRole: jsonCreate.role,
    };

    //!ACT
    const responseUpdated =
      await test.step("4. Update a new created user", async () => {
        const response = await request.put(
          `/api/v1/users/${createdUser.userId}`,
          {
            data: {
              email: updatedUniqueEmail,
              name: "Changed name",
            },
            failOnStatusCode: true,
          },
        );
        return response;
      });

    const jsonUpdate = await responseUpdated.json();
    updatedUser = {
      userId: jsonUpdate.id,
      userEmail: jsonUpdate.email,
      userName: jsonUpdate.name,
    };

    //!ASSERT
    await test.step("5 Verify the Status Code", async () => {
      expect.soft(responseUpdated).toBeOK();
      expect.soft(responseUpdated.status()).toBe(200);
      expect.soft(responseUpdated.statusText()).toBe("OK");
    });

    await test.step(`6 Verify that updated user has only updated email and name`, async () => {
      const responseGetUpdatedUser = await request.get(
        `/api/v1/users/${updatedUser.userId}`,
        { failOnStatusCode: true },
      );
      const jsonGet = await responseGetUpdatedUser.json();
      expect.soft(jsonGet).toHaveProperty("email", updatedUser.userEmail);
      expect.soft(jsonGet).toHaveProperty("name", updatedUser.userName);
      expect.soft(jsonGet).toHaveProperty("id", createdUser.userId);
      expect.soft(jsonGet).toHaveProperty("password", createdUser.userPassword);
      expect.soft(jsonGet).toHaveProperty("avatar", createdUser.userAvatar);
      expect.soft(jsonGet).toHaveProperty("role", createdUser.userRole);
    });

    await test.step("7. Verify the headers", async () => {
      const headers = responseUpdated.headers();
      expect.soft(headers["access-control-allow-origin"]).toBe("*");
      expect.soft(headers["content-type"]).toContain("application/json");
      expect.soft(Number(headers["content-length"])).toBeGreaterThan(100);
    });
  },
);
