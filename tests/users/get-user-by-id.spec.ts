import { test, expect } from "@playwright/test";
import { TAG } from "../tags";
import { User } from "../../app/json-schemas/User";

function getRandomNumber() {
  return Math.floor(Math.random() * 100000);
}

function getNonExistingId(jsonOfUsers) {
  if (jsonOfUsers.length === 0) {
    return 1;
  }
  const maxId = Math.max(...jsonOfUsers.map((user) => user.id));
  return maxId + 10;
}

test(
  "get user by id - it should be successful",
  { tag: [TAG.users, TAG.regression, TAG.smoke] },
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
      userPassword: jsonCreate.password,
      userName: jsonCreate.name,
      userAvatar: jsonCreate.avatar,
    };

    // !ACT
    const responseGetCreatedUser =
      await test.step(`3. Get created user by ID = ${createdUser.userId}`, async () => {
        const response = await request.get(
          `/api/v1/users/${createdUser.userId}`,
          { failOnStatusCode: true },
        );
        return response;
      });

    // !ASSERT

    await test.step("4 Verify the Status Code", async () => {
      expect.soft(responseGetCreatedUser).toBeOK();
      expect.soft(responseGetCreatedUser.status()).toBe(200);
      expect.soft(responseGetCreatedUser.statusText()).toBe("OK");
    });

    await test.step(`5. Verify that created product was retrieved successfully by ID = ${createdUser.userId}`, async () => {
      const jsonGet = await responseGetCreatedUser.json();
      expect.soft(jsonGet).toHaveProperty("id", createdUser.userId);
      expect.soft(jsonGet).toHaveProperty("email", createdUser.userEmail);
      expect.soft(jsonGet).toHaveProperty("password", createdUser.userPassword);
      expect.soft(jsonGet).toHaveProperty("name", createdUser.userName);
      expect.soft(jsonGet).toHaveProperty("avatar", createdUser.userAvatar);
    });

    await test.step("6. Verify the headers", async () => {
      const headers = responseGetCreatedUser.headers();
      expect.soft(headers["access-control-allow-origin"]).toBe("*");
      expect.soft(headers["content-type"]).toContain("application/json");
      expect.soft(Number(headers["content-length"])).toBeGreaterThan(100);
    });

    await test.step("7. Verify that json corresponds to schema", async () => {
      const result = User.safeParse(jsonCreate);
      expect(result.success, { message: result.error?.message }).toBeTruthy;
    });
  },
);

test(
  "get user by non-existing id - it should be 404 error",
  { tag: [TAG.regression, TAG.users] },
  async ({ request }) => {
    //!ARRANGE
    let nonExistingUserID;
    const responseGetAllUsers =
      await test.step("1. Get all users", async () => {
        const response = await request.get("/api/v1/users", {
          failOnStatusCode: true,
        });
        return response;
      });

    nonExistingUserID =
      await test.step("2. Find the ID that doesn't belong to any user", async () => {
        const jsonOfUsers = await responseGetAllUsers.json();
        return getNonExistingId(jsonOfUsers);
      });

    //!ACT
    const responseGetByNonExistingID =
      await test.step(`3 Get a user by non-existing ID = ${nonExistingUserID}`, async () => {
        const response = await request.get(
          `/api/v1/users/${nonExistingUserID}`,
          { failOnStatusCode: false },
        );
        return response;
      });
    //!ASSERT
    await test.step(`10. Verify getting user by non-existing ID = ${nonExistingUserID}`, async () => {
      expect(responseGetByNonExistingID.status()).toBe(404);
    });
  },
);
