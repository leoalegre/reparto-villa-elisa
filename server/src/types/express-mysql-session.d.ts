declare module "express-mysql-session" {
  import session from "express-session";

  interface MySQLStoreOptions {
    host?: string;
    port?: number;
    user?: string;
    password?: string;
    database?: string;
    expiration?: number;
    createDatabaseTable?: boolean;
    schema?: { tableName?: string };
    connectionLimit?: number;
    waitForConnections?: boolean;
    queueLimit?: number;
  }

  function expressMysqlSession(
    session: typeof import("express-session")
  ): new (options: MySQLStoreOptions) => session.Store & { close(): void };

  export = expressMysqlSession;
}
