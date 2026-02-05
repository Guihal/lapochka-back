export default defineConfig({
  server: {
    host: "0.0.0.0", // чтобы принимать подключения извне
    port: 1337,
    allowedHosts: ["lapochkagame.ru", "www.lapochkagame.ru", "localhost"],
  },
});
