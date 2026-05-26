import pickle

# Open the pickle file in read-binary mode
with open('phi_features.pkl', 'rb') as file:
    features = pickle.load(file)

# Print or inspect the features
print(features)

