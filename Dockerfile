# Stage 1: Build the Spring Boot application with Java 21
FROM eclipse-temurin:21-jdk-jammy AS builder
WORKDIR /app

COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw

COPY src ./src
RUN ./mvnw -B package -DskipTests

# Stage 2: Run the packaged JAR on Java 21 JRE
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app

COPY --from=builder /app/target/*.jar app.jar

ENV H2_CONSOLE_ENABLED=false
ENV JPA_SHOW_SQL=false

EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
