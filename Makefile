# GitneaPig — Docker Compose 실행 단축 명령
# 사용법: make help

COMPOSE := docker compose
ENV_FILE := .env

.DEFAULT_GOAL := all
.PHONY: all help env up build down stop start restart logs ps clean fclean re

all: up ## .env 확인 후 전체 스택을 빌드·실행 (기본)

help: ## 사용 가능한 명령 보기
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  make %-8s %s\n", $$1, $$2}'

env: ## .env가 없을 때만 무작위 비밀값으로 생성 (기존 파일은 절대 덮어쓰지 않음)
	@if [ -f $(ENV_FILE) ]; then \
		echo "$(ENV_FILE) already exists — kept as is."; \
	elif command -v pnpm >/dev/null 2>&1 && command -v node >/dev/null 2>&1; then \
		pnpm env:init; \
	elif command -v openssl >/dev/null 2>&1; then \
		cp .env.example $(ENV_FILE) && chmod 600 $(ENV_FILE) && \
		sed -i.bak \
			-e "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$$(openssl rand -hex 24)/" \
			-e "s/^JWT_SECRET=.*/JWT_SECRET=$$(openssl rand -hex 48)/" \
			-e "s/^API_KEY_HMAC_SECRET=.*/API_KEY_HMAC_SECRET=$$(openssl rand -hex 48)/" \
			$(ENV_FILE) && rm -f $(ENV_FILE).bak && \
		echo "Created $(ENV_FILE) with random secrets. Configure 42 OAuth separately."; \
	else \
		echo "Need pnpm+node or openssl to create $(ENV_FILE)." >&2; exit 1; \
	fi

up: env ## 이미지를 빌드하고 백그라운드로 실행
	$(COMPOSE) up --build -d
	@echo "Open https://localhost:8443  (logs: make logs)"

build: env ## 이미지만 다시 빌드
	$(COMPOSE) build

stop: ## 컨테이너 일시 정지 (삭제하지 않음)
	$(COMPOSE) stop

start: ## 정지한 컨테이너 다시 시작
	$(COMPOSE) start

restart: ## 컨테이너 재시작
	$(COMPOSE) restart

logs: ## 전체 로그 따라보기 (Ctrl+C로 빠져나옴)
	$(COMPOSE) logs -f

ps: ## 컨테이너 상태 보기
	$(COMPOSE) ps

down: ## 컨테이너·네트워크 제거 (DB·아바타·인증서 볼륨은 유지)
	$(COMPOSE) down

clean: down ## down과 같음 (데이터 유지)

fclean: ## 볼륨까지 영구 삭제 + 이미지 제거 (DB 데이터가 사라짐, 확인 필요)
	@printf "This permanently deletes the database, avatars and TLS volumes. Type 'yes': "; \
		read answer; [ "$$answer" = "yes" ] || { echo "Cancelled."; exit 1; }
	$(COMPOSE) down -v --rmi local --remove-orphans

re: down up ## 데이터는 유지하고 다시 빌드·실행
