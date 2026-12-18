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
                        -t yasirunawod/lankatransit-backend:${BUILD_NUMBER} \
                        -t yasirunawod/lankatransit-backend:latest \
                        ./Backend

                    docker build \
                        -t yasirunawod/lankatransit-frontend:${BUILD_NUMBER} \
                        -t yasirunawod/lankatransit-frontend:latest \
                        ./Frontend
                '''
            }
        }

        stage('Push Docker Images') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-lankatransit',
                        usernameVariable: 'DOCKERHUB_USERNAME',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    )
                ]) {
                    sh '''
                        set +x

                        printf '%s' "$DOCKERHUB_TOKEN" | docker login \
                            -u "$DOCKERHUB_USERNAME" \
                            --password-stdin

                        trap 'docker logout >/dev/null 2>&1 || true' EXIT

                        docker push yasirunawod/lankatransit-backend:${BUILD_NUMBER}
                        docker push yasirunawod/lankatransit-backend:latest

                        docker push yasirunawod/lankatransit-frontend:${BUILD_NUMBER}
                        docker push yasirunawod/lankatransit-frontend:latest
                    '''
                }
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    docker compose pull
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
                    echo "Waiting for backend to become ready..."

                    for i in $(seq 1 15); do
                        if curl -fsS http://localhost:3001/; then
                            echo
                            echo "Backend is ready!"
                            exit 0
                        fi

                        echo "Backend not ready yet. Waiting 2 seconds..."
                        sleep 2
                    done

                    echo "Backend did not become ready."
                    exit 1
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
