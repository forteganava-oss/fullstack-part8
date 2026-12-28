const { ApolloServer } = require("@apollo/server");
const {
  ApolloServerPluginDrainHttpServer,
} = require("@apollo/server/plugin/drainHttpServer");
const { expressMiddleware } = require("@as-integrations/express5");
const createBookCountLoader = require('./bookCountLoader')
const cors = require("cors");
const express = require("express");
const { makeExecutableSchema } = require("@graphql-tools/schema"); // Corregido: 2 "o"
const http = require("http");
const { WebSocketServer } = require("ws");
const { useServer } = require("graphql-ws/use/ws");
const jwt = require("jsonwebtoken");
const typeDefs = require("./schema");
const resolvers = require("./resolvers");
const User = require("./models/user");

const getUserFromAuthHeader = async (auth) => {
  if (!auth || !auth.startsWith("Bearer ")) {
    return null;
  }
  const decodedToken = jwt.verify(auth.substring(7), process.env.JWT_SECRET);
  return User.findById(decodedToken.id);
};

// Envolvemos todo en la función startServer que exportas al final
const startServer = async (port) => {
  // 1. Crear app de Express y servidor HTTP nativo
  const app = express();
  const httpServer = http.createServer(app);

  // 2. Configurar WebSocketServer sobre el httpServer
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: "/",
  });

  const schema = makeExecutableSchema({ typeDefs, resolvers });
  
  // 3. Conectar GraphQL con WebSockets
  const serverCleanup = useServer({ schema }, wsServer);

  // 4. Configurar Apollo Server
  const server = new ApolloServer({
    schema,
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose();
            },
          };
        },
      },
    ],
  });

  await server.start();

  app.use(
    "/",
    cors(),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => {
        const auth = req.headers.authorization;
        const currentUser = await getUserFromAuthHeader(auth);
        const bookCountLoader = createBookCountLoader()
        return { currentUser, bookCountLoader };
      },
    })
  );

  httpServer.listen(port, () =>
    console.log(`Server is now running on http://localhost:${port}`)
  );
};

module.exports = startServer;

