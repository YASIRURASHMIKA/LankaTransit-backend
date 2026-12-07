pipeline {
    agent {
        label 'rootless-docker'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Validate Compose') {
            steps {
                sh '''
                    cp /home/user/LankaTransit-backend/Backend/.env Backend/.env
                    docker compose config --quiet
                '''
            }
        }


        stage('Build Docker Images') {
            steps {
                sh '''
                    docker build \
                        -t ghcr.io/yasirurashmika/lankatransit-backend:${BUILD_NUMBER} \
                        -t ghcr.io/yasirurashmika/lankatransit-backend:latest \
                        ./Backend

                    docker build \
                        -t ghcr.io/yasirurashmika/lankatransit-frontend:${BUILD_NUMBER} \
                        -t ghcr.io/yasirurashmika/lankatransit-frontend:latest \
                        ./Frontend
                '''
            }
        }

        stage('Push Docker Images') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'ghcr-lankatransit',
                        usernameVariable: 'GHCR_USERNAME',
                        passwordVariable: 'GHCR_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x

                        printf '%s' "$GHCR_TOKEN" | docker login ghcr.io \
                            -u "$GHCR_USERNAME" \
                            --password-stdin

                        trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT

                        docker push ghcr.io/yasirurashmika/lankatransit-backend:${BUILD_NUMBER}
                        docker push ghcr.io/yasirurashmika/lankatransit-backend:latest

                        docker push ghcr.io/yasirurashmika/lankatransit-frontend:${BUILD_NUMBER}
                        docker push ghcr.io/yasirurashmika/lankatransit-frontend:latest
                    '''
                }
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    BACKEND_PORT=3001 FRONTEND_PORT=8082 docker compose up -d --force-recreate
                '''
            }
        }

        stage('Check Containers') {
            steps {
                sh '''
                    docker compose ps
                '''
            }
        }

        stage('Test Backend') {
            steps {
                sh '''
                    curl -f http://localhost:3001/
                '''
            }
        }

        stage('Test Frontend') {
            steps {
                sh '''
                    curl -f http://localhost:8082/
                '''
            }
        }
    }

    post {
        success {
            echo 'CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'CI/CD pipeline failed!'
        }
    }
}
