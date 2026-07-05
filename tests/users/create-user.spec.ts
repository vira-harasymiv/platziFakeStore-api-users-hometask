import { test, expect } from "@playwright/test";
import { TAG } from "../tags";
import { User } from "../../app/json-schemas/User";

function getRandomNumber() {
  return Math.floor(Math.random() * 100000);
}

test(
  "create a new user - it should be successful",
  { tag: [TAG.users, TAG.regression, TAG.smoke] },
  async ({ request }) => {
    //! ARRANGE
    let createdUser;
    const uniqueEmail =
      await test.step("1. Preconditions: prepare a unique email", async () => {
        return `test${getRandomNumber()}@gmail.com`;
      });

    //! ACT
    const responseCreatedUser =
      await test.step("2. Create a new user", async () => {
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

    const jsonCreate = await responseCreatedUser.json();
    createdUser = {
      userId: jsonCreate.id,
      userEmail: jsonCreate.email,
      userPassword: jsonCreate.password,
      userName: jsonCreate.name,
      userAvatar: jsonCreate.avatar,
    };

    // ! ASSERT

    await test.step("3. Verify the Status Code", async () => {
      expect.soft(responseCreatedUser).toBeOK();
      expect.soft(responseCreatedUser.status()).toBe(201);
      expect.soft(responseCreatedUser.statusText()).toBe("Created");
    });

    await test.step("4. Verify the headers", async () => {
      const headers = responseCreatedUser.headers();
      expect.soft(headers["access-control-allow-origin"]).toBe("*");
      expect.soft(headers["content-type"]).toContain("application/json");
      expect.soft(Number(headers["content-length"])).toBeGreaterThan(100);
    });

    await test.step("5. Verify if the user has been created", async () => {
      const responseGetCreatedUser = await request.get(
        `/api/v1/users/${createdUser.userId}`,
        { failOnStatusCode: true },
      );
      const jsonGetCreatedUser = await responseGetCreatedUser.json();
      expect(jsonCreate).toMatchObject(jsonGetCreatedUser);
    });

    await test.step("6. Verify that json corresponds to schema", async () => {
      const result = User.safeParse(jsonCreate);
      expect(result.success, { message: result.error?.message }).toBeTruthy;
    });
  },
);

test.describe(
  "negative scenarios",
  { tag: [TAG.regression, TAG.users] },
  () => {
    test("Create user with an invalid email", async ({ request }) => {
      //!ARRANGE
      //!ACT
      const responseNotValidEmail =
        await test.step("1. Create a new user with invalid email in the request body", async () => {
          const response = await request.post("/api/v1/users/", {
            data: {
              name: "Test User",
              email: "Test@",
              password: "1234",
              avatar: "https://picsum.photos/800",
            },
            failOnStatusCode: false,
          });
          return response;
        });

      //!ASSERT
      await test.step("2. Verify the response after user creation with an invalid email", async () => {
        const json = await responseNotValidEmail.json();
        expect.soft(responseNotValidEmail.status()).toBe(400);
        expect.soft(responseNotValidEmail.statusText()).toBe("Bad Request");
        expect.soft(json.message[0]).toBe("email must be an email");
      });
    });

    test("Create user without email", async ({ request }) => {
      //!ARRANGE
      //!ACT
      const responseWithoutEmail =
        await test.step("1. Create a new user without email in the request body", async () => {
          const response = await request.post("/api/v1/users/", {
            data: {
              name: "Test User",
              password: "1234",
              avatar: "https://picsum.photos/800",
            },
            failOnStatusCode: false,
          });
          return response;
        });

      //!ASSERT
      await test.step("2. Verify the response after user creation without email", async () => {
        const json = await responseWithoutEmail.json();
        expect.soft(responseWithoutEmail.status()).toBe(400);
        expect.soft(responseWithoutEmail.statusText()).toBe("Bad Request");
        expect.soft(json.message[0]).toContain("email should not be empty");
      });
    });

    test("Create a new user without password", async ({ request }) => {
      //!ARRANGE
      const uniqueEmail =
        await test.step("1. Preconditions: prepare a unique email", async () => {
          return `test${getRandomNumber()}@gmail.com`;
        });
      //!ACT
      const responseWithoutPassword =
        await test.step("2. Create a new user without password in the request body", async () => {
          const response = await request.post("/api/v1/users/", {
            data: {
              name: "Test User",
              email: uniqueEmail,
              avatar: "https://picsum.photos/800",
            },
            failOnStatusCode: false,
          });
          return response;
        });

      //!ASSERT
      await test.step("3. Verify the response after user creation without password", async () => {
        const json = await responseWithoutPassword.json();
        expect.soft(responseWithoutPassword.status()).toBe(400);
        expect.soft(responseWithoutPassword.statusText()).toBe("Bad Request");
        expect
          .soft(json.message[0])
          .toContain("password must be longer than or equal to 4 characters");
      });
    });

    test("Create a new user without name", async ({ request }) => {
      //!ARRANGE
      const uniqueEmail =
        await test.step("1. Preconditions: prepare a unique email", async () => {
          return `test${getRandomNumber()}@gmail.com`;
        });
      //!ACT
      const responseWithoutName =
        await test.step("2. Create a new user without name in the request body", async () => {
          const response = await request.post("/api/v1/users/", {
            data: {
              password: "1234",
              email: uniqueEmail,
              avatar: "https://picsum.photos/800",
            },
            failOnStatusCode: false,
          });
          return response;
        });

      //!ASSERT
      await test.step("3. Verify the response after user creation without name", async () => {
        const json = await responseWithoutName.json();
        expect.soft(responseWithoutName.status()).toBe(400);
        expect.soft(responseWithoutName.statusText()).toBe("Bad Request");
      });
    });

    test("Create a new user without avatar", async ({ request }) => {
      //!ARRANGE
      const uniqueEmail =
        await test.step("1. Preconditions: prepare a unique email", async () => {
          return `test${getRandomNumber()}@gmail.com`;
        });
      //!ACT
      const responseWithoutAvatar =
        await test.step("2. Create a new user without avatar in the request body", async () => {
          const response = await request.post("/api/v1/users/", {
            data: {
              name: "Test User",
              password: "1234",
              email: uniqueEmail,
            },
            failOnStatusCode: false,
          });
          return response;
        });

      //!ASSERT
      await test.step("3. Verify the response after user creation without avatar", async () => {
        const json = await responseWithoutAvatar.json();
        expect.soft(responseWithoutAvatar.status()).toBe(400);
        expect.soft(responseWithoutAvatar.statusText()).toBe("Bad Request");
        expect.soft(json.message[0]).toContain("avatar should not be empty");
      });
    });
  },
);
