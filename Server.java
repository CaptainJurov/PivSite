import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;

public class Server {

    private static final String PUBLIC_DIR = ".";

    public static void main(String[] args) throws Exception {
        String hostname = "0.0.0.0";
        int port = 8080;
        HttpServer server = HttpServer.create(new InetSocketAddress(hostname, port), 0);

        server.createContext("/", exchange -> {
            try {
                handleRequest(exchange);
            } catch (IOException e) {
                exchange.sendResponseHeaders(500, 0);
                exchange.getResponseBody().write("Server error".getBytes());
            } finally {
                exchange.close();
            }
        });

        System.out.println("Server started on "+hostname+":"+port);
        server.start();
    }

    private static void handleRequest(HttpExchange exchange) throws IOException {
        String requestPath = exchange.getRequestURI().getPath();
        if (requestPath.equals("/")) {
            requestPath = "/index.html";
        }

        Path filePath = Path.of(PUBLIC_DIR + requestPath).normalize();

        if (!Files.exists(filePath)) {
            exchange.sendResponseHeaders(404, 0);
            exchange.getResponseBody().write("Not Found".getBytes());
            return;
        }
        String contentType = Files.probeContentType(filePath);
        if (contentType == null) contentType = "application/octet-stream";

        byte[] content = Files.readAllBytes(filePath);

        exchange.getResponseHeaders().add("Content-Type", contentType);
        exchange.sendResponseHeaders(200, content.length);

        OutputStream os = exchange.getResponseBody();
        os.write(content);
        os.flush();
    }
}
