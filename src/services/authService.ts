import crypto from "crypto";

interface AuthTokenPayload {
  role: "admin";
  exp: number;
}

const encode = (value: string) => Buffer.from(value).toString("base64url");

const decode = (value: string) => Buffer.from(value, "base64url").toString("utf8");

export class AuthService {
  constructor(
    private readonly adminUsername: string,
    private readonly adminPassword: string,
    private readonly secret: string
  ) {}

  login(username: string, password: string): string | null {
    if (username !== this.adminUsername || password !== this.adminPassword) {
      return null;
    }

    const payload: AuthTokenPayload = {
      role: "admin",
      exp: Date.now() + 1000 * 60 * 60 * 8
    };

    const payloadJson = JSON.stringify(payload);
    const payloadPart = encode(payloadJson);
    const signature = this.sign(payloadPart);
    return `${payloadPart}.${signature}`;
  }

  verify(token: string): boolean {
    const [payloadPart, signature] = token.split(".");

    if (!payloadPart || !signature) {
      return false;
    }

    if (this.sign(payloadPart) !== signature) {
      return false;
    }

    try {
      const payload = JSON.parse(decode(payloadPart)) as AuthTokenPayload;
      return payload.role === "admin" && payload.exp > Date.now();
    } catch {
      return false;
    }
  }

  private sign(value: string): string {
    return crypto.createHmac("sha256", this.secret).update(value).digest("base64url");
  }
}
