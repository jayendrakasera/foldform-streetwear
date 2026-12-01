# Build the Spring Boot API with the repository's Java 21 Maven project.
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /workspace

# The repository root is the Docker build context (required by Render setup).
COPY apps/api/pom.xml ./pom.xml
COPY apps/api/src ./src

RUN mvn -B -DskipTests package

# Run the packaged API on a small Java 21 runtime image.
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /workspace/target/foldform-api-*.jar /app/app.jar

ENV PORT=8080
EXPOSE 8080

# Spring Boot reads Render's PORT environment variable via application.yml.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
