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

stage('Test GHCR Authentication') {
    steps {
        withCredentials([
            usernamePassword(
                credentialsId: 'ghcr-lankatransit',
                usernameVariable: 'GHCR_USERNAME',
                passwordVariable: 'GHCR_TOKEN'
            )
        ]) {
            sh '''
                echo "$GHCR_TOKEN" | docker login ghcr.io \
                    -u "$GHCR_USERNAME" \
                    --password-stdin
            '''
        }
    }
}

        stage('Pull Images') {
            steps {
                sh 'docker compose pull'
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
