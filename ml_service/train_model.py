import os
import json
import kagglehub
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras import layers, models
from logger import setup_logger

logger = setup_logger(__name__)

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 15  # you can increase later if needed


def download_dataset():
    """Download the cotton leaf disease dataset via kagglehub."""
    logger.info("Starting dataset download from Kaggle...")
    path = kagglehub.dataset_download("seroshkarim/cotton-leaf-disease-dataset")
    logger.info(f"Dataset downloaded to: {path}")
    return path


def build_model(num_classes: int):
    logger.info(f"Building model with {num_classes} classes...")
    base_model = MobileNetV2(
        input_shape=(*IMG_SIZE, 3),
        include_top=False,
        weights="imagenet",
    )
    base_model.trainable = False  # freeze base for now
    logger.debug("MobileNetV2 base model loaded with frozen weights")

    inputs = layers.Input(shape=(*IMG_SIZE, 3))
    x = tf.keras.applications.mobilenet_v2.preprocess_input(inputs)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(num_classes, activation="softmax")(x)

    model = models.Model(inputs, outputs)
    model.compile(
        optimizer=tf.keras.optimizers.Adam(1e-4),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    logger.info("Model compiled successfully")
    return model


def main():
    logger.info("Starting model training pipeline...")
    
    dataset_root = download_dataset()

    # IMPORTANT: use the 'cotton' subfolder where classes live:
    #   cotton/
    #     bact/
    #     curl_virus/
    #     fussarium_wilt/
    #     healthy/
    train_dir = os.path.join(dataset_root, "cotton")
    logger.info(f"Using training directory: {train_dir}")

    datagen = ImageDataGenerator(
        horizontal_flip=True,
        vertical_flip=True,
        rotation_range=20,
        zoom_range=0.2,
        validation_split=0.2,
        # IMPORTANT: no rescale here, MobileNetV2 preprocess_input will handle it
    )

    logger.info("Creating training data generator...")
    train_gen = datagen.flow_from_directory(
        train_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="categorical",
        subset="training",
    )

    logger.info("Creating validation data generator...")
    val_gen = datagen.flow_from_directory(
        train_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="categorical",
        subset="validation",
    )

    logger.info(f"Class indices: {train_gen.class_indices}")

    num_classes = train_gen.num_classes
    logger.info(f"Detected number of classes: {num_classes}")

    model = build_model(num_classes)

    logger.info(f"Starting training for {EPOCHS} epochs...")
    model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=EPOCHS,
    )

    logger.info("Training completed. Saving model...")
    os.makedirs("saved_model", exist_ok=True)
    model.save("saved_model/cotton_leaf_model.keras")  # new Keras format
    logger.info("Model saved to saved_model/cotton_leaf_model.keras")

    with open("saved_model/class_indices.json", "w") as f:
        json.dump(train_gen.class_indices, f)
    logger.info("Class indices saved to saved_model/class_indices.json")

    logger.info("Model training pipeline completed successfully!")


if __name__ == "__main__":
    logger.info("=" * 50)
    logger.info("Cotton Leaf Disease Model Training")
    logger.info("=" * 50)
    try:
        main()
        logger.info("Training finished successfully")
    except Exception as e:
        logger.error(f"Training failed with error: {str(e)}", exc_info=True)
        raise
