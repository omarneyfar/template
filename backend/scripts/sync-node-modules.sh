    #!/bin/bash
    set -e

    CONTAINER_NAME=$1
    LOCAL_PATH="./node_modules"

    if [ -z "$CONTAINER_NAME" ]; then
        echo "❌ Error: Container name not provided"
        echo "Usage: ./scripts/sync-node-modules.sh <container-name>"
        exit 1
    fi

    echo "🔄 Syncing node_modules from container: $CONTAINER_NAME"

    if ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
        echo "❌ Error: Container '$CONTAINER_NAME' is not running"
        exit 1
    fi

    echo "📦 Copying node_modules from container to local..."
    docker cp ${CONTAINER_NAME}:/app/node_modules ./node_modules_temp

    echo "🔀 Replacing local node_modules..."
    rm -rf "$LOCAL_PATH"
    mv ./node_modules_temp "$LOCAL_PATH"

    echo "✅ node_modules synced successfully!"
    echo "📊 Size: $(du -sh $LOCAL_PATH | cut -f1)"
