# Render runs Java apps with Docker.
# Step 1: build the .jar with Maven
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -q -DskipTests package

# Step 2: run the .jar with a small Java image
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
# -Xmx keeps Java inside Render's free 512 MB of memory
ENTRYPOINT ["java", "-Xmx350m", "-jar", "app.jar"]
