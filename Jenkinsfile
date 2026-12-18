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

        stage('Deploy to Azure') {
            steps {
                sh '''
                    ssh -i /home/user/.ssh/id_ed25519 \
                        -o StrictHostKeyChecking=no \
                        azureuser@172.198.79.209 \
                        'cd ~/lankatransit && docker compose pull && docker compose up -d --force-recreate'
                '''
            }
        }

        stage('Check Azure Containers') {
            steps {
                sh '''
                    ssh -i /home/user/.ssh/id_ed25519 \
                        -o StrictHostKeyChecking=no \
                        azureuser@172.198.79.209 \
                        'cd ~/lankatransit && docker compose ps'
                '''
            }
        }

        stage('Test Backend') {
            steps {
                sh '''
                    echo "Testing Azure backend..."

                    ssh -i /home/user/.ssh/id_ed25519 \
                        -o StrictHostKeyChecking=no \
                        azureuser@172.198.79.209 \
                        'curl -fsS http://localhost:3000/'

                    echo
                    echo "Azure backend test passed!"
                '''
            }
        }

        stage('Test Frontend') {
            steps {
                sh '''
                    echo "Testing Azure frontend..."

                    curl -f http://172.198.79.209/

                    echo
                    echo "Azure frontend test passed!"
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
